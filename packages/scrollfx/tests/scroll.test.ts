import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  entering,
  horizontalScroll,
  insideScrollBox,
  parallax,
  pinned,
  progressBar,
  supportsScrollTimeline,
  throughViewport,
  toCentre,
} from "../src/effects/scroll";

const VIEWPORT = 800;

describe("progress maths", () => {
  it("throughViewport goes from 0 (entering) to 1 (gone above)", () => {
    expect(throughViewport({ top: 800, height: 200, viewport: VIEWPORT })).toBe(0);
    expect(throughViewport({ top: 300, height: 200, viewport: VIEWPORT })).toBe(0.5);
    expect(throughViewport({ top: -200, height: 200, viewport: VIEWPORT })).toBe(1);
  });

  it("toCentre reaches 1 when the element's centre is at the screen's centre", () => {
    expect(toCentre({ top: 800, height: 200, viewport: VIEWPORT })).toBe(0);
    expect(toCentre({ top: 300, height: 200, viewport: VIEWPORT })).toBe(1);
  });

  it("entering reaches 1 once the whole element is on screen", () => {
    expect(entering({ top: 800, height: 100, viewport: VIEWPORT })).toBe(0);
    expect(entering({ top: 750, height: 100, viewport: VIEWPORT })).toBe(0.5);
    expect(entering({ top: 700, height: 100, viewport: VIEWPORT })).toBe(1);
  });

  it("pinned covers the extra height of a tall section", () => {
    expect(pinned({ top: 0, height: 2800, viewport: VIEWPORT })).toBe(0);
    expect(pinned({ top: -1000, height: 2800, viewport: VIEWPORT })).toBe(0.5);
    expect(pinned({ top: -5000, height: 2800, viewport: VIEWPORT })).toBe(1);
  });
});

describe("feature detection", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("is false without CSS.supports", () => {
    vi.stubGlobal("CSS", undefined);
    expect(supportsScrollTimeline()).toBe(false);
  });

  it("asks the browser about animation-timeline", () => {
    const supports = vi.fn(() => true);
    vi.stubGlobal("CSS", { supports });
    expect(supportsScrollTimeline()).toBe(true);
    expect(supports).toHaveBeenCalledWith("animation-timeline: view()");
  });
});

describe("JavaScript fallback", () => {
  beforeEach(() => {
    vi.stubGlobal("CSS", { supports: () => false });
    // Like a real browser: callbacks run on the next frame, not inside requestAnimationFrame.
    frames = [];
    vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) =>
      frames.push(callback),
    );
    vi.stubGlobal("cancelAnimationFrame", () => {});
    vi.stubGlobal("innerHeight", VIEWPORT);
  });

  let frames: FrameRequestCallback[] = [];
  const nextFrame = () => {
    const due = frames;
    frames = [];
    for (const callback of due) callback(0);
  };

  afterEach(() => {
    document.body.innerHTML = "";
    vi.unstubAllGlobals();
  });

  it("writes page progress to the progress bar on scroll", () => {
    const bar = document.createElement("div");
    document.body.append(bar);
    Object.defineProperty(document.documentElement, "scrollHeight", {
      value: 2800,
      configurable: true,
    });
    Object.defineProperty(document.documentElement, "clientHeight", {
      value: 800,
      configurable: true,
    });

    const undo = progressBar.setup(bar);
    nextFrame();
    expect(bar.style.getPropertyValue("--sfx-progress")).toBe("0");

    vi.stubGlobal("scrollY", 1000);
    window.dispatchEvent(new Event("scroll"));
    window.dispatchEvent(new Event("scroll")); // several events still give one update per frame
    expect(frames).toHaveLength(1);
    nextFrame();
    expect(bar.style.getPropertyValue("--sfx-progress")).toBe("0.5");

    undo?.();
    expect(bar.style.getPropertyValue("--sfx-progress")).toBe("");
  });

  it("measures parallax by layout position, not the shifted box", () => {
    const image = document.createElement("img");
    document.body.append(image);
    Object.defineProperty(image, "offsetTop", { value: 1300 });
    Object.defineProperty(image, "offsetHeight", { value: 200 });
    // A transform would move this box; the effect must not read it.
    image.getBoundingClientRect = () => ({ top: -9999, height: 200 }) as DOMRect;

    vi.stubGlobal("scrollY", 1000);
    const undo = parallax.setup(image);
    nextFrame();
    expect(image.style.getPropertyValue("--sfx-progress")).toBe("0.5");
    undo?.();
  });

  it("stops listening once every element is gone", () => {
    const remove = vi.spyOn(window, "removeEventListener");
    const bar = document.createElement("div");
    progressBar.setup(bar)?.();
    expect(remove).toHaveBeenCalledWith("scroll", expect.any(Function));
  });
});

describe("clipping ancestors", () => {
  afterEach(() => {
    document.body.innerHTML = "";
    vi.unstubAllGlobals();
  });

  it("detects an overflow: hidden wrapper, which would capture the view() timeline", () => {
    const wrapper = document.createElement("div");
    wrapper.style.overflow = "hidden";
    const dot = document.createElement("div");
    wrapper.append(dot);
    document.body.append(wrapper);
    expect(insideScrollBox(dot)).toBe(true);
  });

  it("ignores overflow: clip and plain parents", () => {
    const wrapper = document.createElement("div");
    wrapper.style.overflow = "clip";
    const dot = document.createElement("div");
    wrapper.append(dot);
    document.body.append(wrapper);
    expect(insideScrollBox(dot)).toBe(false);
  });

  it("uses the script path for parallax inside a clipping wrapper, even with native support", () => {
    vi.stubGlobal("CSS", { supports: () => true });
    vi.stubGlobal("requestAnimationFrame", () => 1);
    vi.stubGlobal("cancelAnimationFrame", () => {});
    const wrapper = document.createElement("div");
    wrapper.style.overflow = "hidden";
    const dot = document.createElement("div");
    wrapper.append(dot);
    document.body.append(wrapper);

    const undo = parallax.setup(dot);
    expect(dot.hasAttribute("data-sfx-js")).toBe(true);
    undo?.();
    expect(dot.hasAttribute("data-sfx-js")).toBe(false);
  });

  it("stays on the native path otherwise", () => {
    vi.stubGlobal("CSS", { supports: () => true });
    const dot = document.createElement("div");
    document.body.append(dot);
    parallax.setup(dot);
    expect(dot.hasAttribute("data-sfx-js")).toBe(false);
  });
});

describe("horizontal-scroll", () => {
  afterEach(() => {
    document.body.innerHTML = "";
    vi.unstubAllGlobals();
  });

  it("sets the sideways distance from the row width", () => {
    vi.stubGlobal("CSS", { supports: () => true });
    const section = document.createElement("section");
    const row = document.createElement("div");
    section.append(row);
    document.body.append(section);
    Object.defineProperty(row, "scrollWidth", { value: 2400 });
    Object.defineProperty(section, "clientWidth", { value: 1000 });

    const undo = horizontalScroll.setup(section);
    expect(section.style.getPropertyValue("--sfx-distance")).toBe("1400px");
    undo?.();
    expect(section.style.getPropertyValue("--sfx-distance")).toBe("");
  });

  it("observes only the row, never the section whose height it sets", () => {
    vi.stubGlobal("CSS", { supports: () => true });
    const observed: Element[] = [];
    vi.stubGlobal(
      "ResizeObserver",
      class {
        observe(element: Element) {
          observed.push(element);
        }
        disconnect() {}
      },
    );
    const section = document.createElement("section");
    const row = document.createElement("div");
    section.append(row);
    document.body.append(section);

    horizontalScroll.setup(section)?.();
    expect(observed).toEqual([row]);
  });

  it("declines a section without a row", () => {
    const section = document.createElement("section");
    expect(horizontalScroll.setup(section)).toBeUndefined();
  });
});
