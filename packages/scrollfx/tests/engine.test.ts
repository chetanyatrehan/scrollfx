import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { destroy, init, refresh } from "../src/engine";

const VIEWPORT_HEIGHT = 800;

/**
 * jsdom has no IntersectionObserver. This stand-in records what is observed and
 * lets a test report an element as entering or leaving.
 */
class FakeIntersectionObserver {
  static instances: FakeIntersectionObserver[] = [];
  readonly observed = new Set<Element>();
  readonly rootMargin: string;
  readonly thresholds: number[];

  constructor(
    private readonly callback: IntersectionObserverCallback,
    options: IntersectionObserverInit = {},
  ) {
    this.rootMargin = options.rootMargin ?? "0px";
    this.thresholds = [options.threshold ?? 0].flat();
    FakeIntersectionObserver.instances.push(this);
  }

  observe(element: Element): void {
    this.observed.add(element);
  }

  unobserve(element: Element): void {
    this.observed.delete(element);
  }

  disconnect(): void {
    this.observed.clear();
  }

  report(
    element: Element,
    change: { isIntersecting: boolean; ratio?: number; top?: number; bottom?: number },
  ) {
    if (!this.observed.has(element)) return;
    // The mirror observer's area starts one screen above the viewport.
    const areaTop = this.rootMargin.startsWith("100%") ? -VIEWPORT_HEIGHT : 0;
    const entry = {
      target: element,
      isIntersecting: change.isIntersecting,
      intersectionRatio: change.ratio ?? (change.isIntersecting ? 0.5 : 0),
      boundingClientRect: { top: change.top ?? 0, bottom: change.bottom ?? 0 },
      rootBounds: { top: areaTop, bottom: VIEWPORT_HEIGHT },
    } as unknown as IntersectionObserverEntry;
    this.callback([entry], this as unknown as IntersectionObserver);
  }
}

/** The observer for the default 120px offset. */
const offsetObserver = (margin = "0px 0px -120px 0px") =>
  FakeIntersectionObserver.instances.find((o) => o.rootMargin === margin);
const viewportObserver = () =>
  FakeIntersectionObserver.instances.find((o) => o.thresholds.includes(1));
const mirrorObserver = () =>
  FakeIntersectionObserver.instances.find((o) => o.rootMargin.startsWith("100%"));

function addElement(attributes: Record<string, string>): HTMLElement {
  const div = document.createElement("div");
  for (const [name, value] of Object.entries(attributes)) div.setAttribute(name, value);
  document.body.append(div);
  return div;
}

const html = () => document.documentElement;
const flushMutations = () => new Promise((resolve) => setTimeout(resolve, 0));

beforeEach(() => {
  FakeIntersectionObserver.instances = [];
  vi.stubGlobal("IntersectionObserver", FakeIntersectionObserver);
});

afterEach(() => {
  destroy();
  document.body.innerHTML = "";
  vi.unstubAllGlobals();
});

describe("init", () => {
  it("marks the page ready and sets timing variables on each element", () => {
    const element = addElement({ "data-scrollfx": "fade-up", "data-scrollfx-speed": "fast" });
    init({ delay: 100 });

    expect(html().hasAttribute("data-sfx-ready")).toBe(true);
    expect(element.style.getPropertyValue("--sfx-duration")).toBe("500ms");
    expect(element.style.getPropertyValue("--sfx-delay")).toBe("100ms");
    expect(element.style.getPropertyValue("--sfx-easing")).toContain("cubic-bezier");
  });

  it("does nothing without IntersectionObserver, so content stays visible", () => {
    vi.stubGlobal("IntersectionObserver", undefined);
    addElement({ "data-scrollfx": "fade" });
    init();
    expect(html().hasAttribute("data-sfx-ready")).toBe(false);
  });

  it("restarts cleanly when called twice", () => {
    const element = addElement({ "data-scrollfx": "fade" });
    init({ duration: 300 });
    init({ duration: 2000 });
    expect(element.style.getPropertyValue("--sfx-duration")).toBe("2000ms");
    expect(html().hasAttribute("data-sfx-ready")).toBe(true);
  });

  it("groups elements by offset", () => {
    const near = addElement({ "data-scrollfx": "fade", "data-scrollfx-offset": "0" });
    const far = addElement({ "data-scrollfx": "fade" });
    init();
    expect(offsetObserver("0px 0px 0px 0px")?.observed.has(near)).toBe(true);
    expect(offsetObserver()?.observed.has(far)).toBe(true);
  });
});

describe("revealing", () => {
  it("shows an element when it crosses the offset line", () => {
    const element = addElement({ "data-scrollfx": "fade-up" });
    init();
    offsetObserver()?.report(element, { isIntersecting: true });
    expect(element.hasAttribute("data-sfx-in")).toBe(true);
  });

  it("shows a fully visible element even if it never crosses the offset line", () => {
    const element = addElement({ "data-scrollfx": "fade-up" });
    init();
    viewportObserver()?.report(element, { isIntersecting: true, ratio: 1 });
    expect(element.hasAttribute("data-sfx-in")).toBe(true);
  });

  it("resets an element that leaves through the bottom, so it animates again", () => {
    const element = addElement({ "data-scrollfx": "fade-up" });
    init();
    offsetObserver()?.report(element, { isIntersecting: true });
    viewportObserver()?.report(element, { isIntersecting: false, top: 900 });
    expect(element.hasAttribute("data-sfx-in")).toBe(false);
  });

  it("does not reset an element that is still partly on screen, such as mid-slide", () => {
    const element = addElement({ "data-scrollfx": "slide-up" });
    init();
    offsetObserver()?.report(element, { isIntersecting: true });
    viewportObserver()?.report(element, { isIntersecting: false, top: 700 });
    expect(element.hasAttribute("data-sfx-in")).toBe(true);
  });

  it("keeps an element visible when it leaves through the top", () => {
    const element = addElement({ "data-scrollfx": "fade-up" });
    init();
    offsetObserver()?.report(element, { isIntersecting: true });
    viewportObserver()?.report(element, { isIntersecting: false, top: -300 });
    expect(element.hasAttribute("data-sfx-in")).toBe(true);
  });

  it("stops watching a once element after it is shown", () => {
    const element = addElement({ "data-scrollfx": "fade-up", "data-scrollfx-once": "" });
    init();
    offsetObserver()?.report(element, { isIntersecting: true });
    expect(offsetObserver()?.observed.has(element)).toBe(false);
    expect(viewportObserver()?.observed.has(element)).toBe(false);
    expect(element.hasAttribute("data-sfx-in")).toBe(true);
  });
});

describe("mirror", () => {
  it("is off by default, so elements are not watched above the viewport", () => {
    const element = addElement({ "data-scrollfx": "fade-up" });
    init();
    expect(mirrorObserver()?.observed.has(element)).toBe(false);
  });

  it("resets an element a full screen above the viewport, so scrolling up replays it", () => {
    const element = addElement({ "data-scrollfx": "fade-up" });
    init({ mirror: true });
    offsetObserver()?.report(element, { isIntersecting: true });
    mirrorObserver()?.report(element, { isIntersecting: false, bottom: -VIEWPORT_HEIGHT - 10 });
    expect(element.hasAttribute("data-sfx-in")).toBe(false);
  });

  it("does not report an element below the viewport as above it", () => {
    const element = addElement({ "data-scrollfx": "fade-up" });
    init({ mirror: true });
    offsetObserver()?.report(element, { isIntersecting: true });
    mirrorObserver()?.report(element, { isIntersecting: false, top: 900, bottom: 1000 });
    expect(element.hasAttribute("data-sfx-in")).toBe(true);
  });

  it("can be turned on per element with data-aos-mirror", () => {
    const element = addElement({ "data-aos": "fade-up", "data-aos-mirror": "true" });
    init();
    expect(mirrorObserver()?.observed.has(element)).toBe(true);
  });

  it("does not apply to once elements", () => {
    const element = addElement({ "data-scrollfx": "fade-up", "data-scrollfx-once": "" });
    init({ mirror: true });
    expect(mirrorObserver()?.observed.has(element)).toBe(false);
  });
});

describe("scroll-linked effects", () => {
  it("are never observed for reveal, so they stay visible and are not hidden", () => {
    const bar = addElement({ "data-scrollfx": "progress-bar" });
    init();
    expect(offsetObserver()?.observed.has(bar) ?? false).toBe(false);
    expect(viewportObserver()?.observed.has(bar)).toBe(false);
    expect(bar.hasAttribute("data-sfx-in")).toBe(false);
  });
});

describe("AOS compatibility", () => {
  it("animates data-aos elements with their AOS options", () => {
    const element = addElement({ "data-aos": "zoom-in", "data-aos-duration": "400" });
    init();
    expect(element.getAttribute("data-scrollfx")).toBe("zoom-in");
    expect(element.style.getPropertyValue("--sfx-duration")).toBe("400ms");
  });

  it("does not overwrite an existing data-scrollfx value", () => {
    const element = addElement({ "data-scrollfx": "flip-up", "data-aos": "fade" });
    init();
    expect(element.getAttribute("data-scrollfx")).toBe("flip-up");
  });
});

describe("elements added later", () => {
  it("tracks elements added after init", async () => {
    init();
    const element = addElement({ "data-scrollfx": "fade" });
    await flushMutations();
    expect(offsetObserver()?.observed.has(element)).toBe(true);
  });

  it("stops watching elements that are removed", async () => {
    const element = addElement({ "data-scrollfx": "fade" });
    init();
    element.remove();
    await flushMutations();
    expect(offsetObserver()?.observed.has(element)).toBe(false);
    expect(viewportObserver()?.observed.has(element)).toBe(false);
  });

  it("refresh picks up elements the mutation observer missed", () => {
    vi.stubGlobal("MutationObserver", undefined);
    init();
    const element = addElement({ "data-scrollfx": "fade" });
    refresh();
    expect(offsetObserver()?.observed.has(element)).toBe(true);
  });
});

describe("destroy", () => {
  it("restores every element and the page", () => {
    const shown = addElement({ "data-aos": "fade", "data-aos-once": "true" });
    const waiting = addElement({ "data-scrollfx": "fade-up" });
    init();
    offsetObserver()?.report(shown, { isIntersecting: true });

    destroy();

    expect(html().hasAttribute("data-sfx-ready")).toBe(false);
    for (const element of [shown, waiting]) {
      expect(element.hasAttribute("data-sfx-in")).toBe(false);
      expect(element.style.getPropertyValue("--sfx-duration")).toBe("");
    }
    expect(shown.hasAttribute("data-scrollfx")).toBe(false);
    expect(waiting.getAttribute("data-scrollfx")).toBe("fade-up");
    expect(viewportObserver()?.observed.size).toBe(0);
  });

  it("is safe to call before init", () => {
    expect(() => destroy()).not.toThrow();
  });
});
