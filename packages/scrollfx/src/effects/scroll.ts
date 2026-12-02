import type { Effect, StyledElement } from "./types";

/**
 * Scroll-linked effects follow the scroll position instead of playing once.
 *
 * Browsers with CSS scroll-driven animations (`animation-timeline`) run them
 * entirely in CSS. Elsewhere, and for elements inside a clipping box (see
 * insideScrollBox), the element gets the attribute data-sfx-js and one passive scroll
 * listener writes its progress (0–1) to `--sfx-progress`; the stylesheet's
 * [data-sfx-js] rules turn that into a transform.
 */

export function supportsScrollTimeline(): boolean {
  return (
    typeof CSS !== "undefined" &&
    typeof CSS.supports === "function" &&
    CSS.supports("animation-timeline: view()")
  );
}

const clamp = (value: number) => Math.min(1, Math.max(0, value));

/** Where an element sits relative to the viewport, ignoring its own transform. */
export interface Measure {
  top: number;
  height: number;
  viewport: number;
}

/** 0 when the element's top enters at the bottom, 1 when its bottom leaves at the top. */
export const throughViewport = ({ top, height, viewport }: Measure) =>
  clamp((viewport - top) / (viewport + height));

/** 0 when the element starts to enter, 1 when its centre reaches the centre of the screen. */
export const toCentre = ({ top, height, viewport }: Measure) =>
  clamp((viewport - top) / ((viewport + height) / 2));

/** 0 when the element starts to enter, 1 once it is fully in view. */
export const entering = ({ top, height, viewport }: Measure) =>
  clamp((viewport - top) / Math.max(height, 1));

/** For a section taller than the screen: 0 when its top reaches the top, 1 when its bottom reaches the bottom. */
export const pinned = ({ top, height, viewport }: Measure) =>
  clamp(-top / Math.max(height - viewport, 1));

/**
 * Page position from offsetTop, which a transform does not change. Measuring
 * with getBoundingClientRect would include the parallax shift we applied
 * ourselves and feed it back into the next frame.
 */
function measure(element: Element): Measure {
  const viewport = window.innerHeight;
  if (!(element instanceof HTMLElement)) {
    const box = element.getBoundingClientRect();
    return { top: box.top, height: box.height, viewport };
  }
  let top = 0;
  for (
    let node: HTMLElement | null = element;
    node;
    node = node.offsetParent as HTMLElement | null
  ) {
    top += node.offsetTop;
  }
  return { top: top - window.scrollY, height: element.offsetHeight, viewport };
}

function pageProgress(): number {
  const root = document.documentElement;
  const scrollable = root.scrollHeight - root.clientHeight;
  return scrollable > 0 ? clamp(window.scrollY / scrollable) : 0;
}

/** One target element and how to compute its progress. */
interface Target {
  element: StyledElement;
  progress: () => number;
}

/** The JavaScript fallback: a single scroll listener for every scroll-linked element. */
const fallback = {
  sources: new Map<StyledElement, () => Target[]>(),
  frame: undefined as number | undefined,

  schedule(): void {
    fallback.frame ??= requestAnimationFrame(fallback.update);
  },

  update(): void {
    fallback.frame = undefined;
    const targets = [...fallback.sources.values()].flatMap((source) => source());
    // Read every position first, then write, so the browser lays out the page once per frame.
    const values = targets.map((target) => target.progress());
    targets.forEach((target, index) => {
      target.element.style.setProperty("--sfx-progress", String(values[index]));
    });
  },

  add(element: StyledElement, source: () => Target[]): () => void {
    if (fallback.sources.size === 0) {
      window.addEventListener("scroll", fallback.schedule, { passive: true });
      window.addEventListener("resize", fallback.schedule, { passive: true });
    }
    fallback.sources.set(element, source);
    fallback.schedule();

    return () => {
      for (const target of source()) target.element.style.removeProperty("--sfx-progress");
      fallback.sources.delete(element);
      if (fallback.sources.size === 0) {
        window.removeEventListener("scroll", fallback.schedule);
        window.removeEventListener("resize", fallback.schedule);
        if (fallback.frame !== undefined) cancelAnimationFrame(fallback.frame);
        fallback.frame = undefined;
      }
    };
  },
};

/**
 * True when an ancestor below <body> clips or scrolls (overflow hidden, auto or
 * scroll). CSS view() timelines attach to the nearest such box instead of the
 * page, so an element inside one would never move with the page. A common case
 * is a parallax layer inside an `overflow: hidden` wrapper. `overflow: clip`
 * does not create a scroll box and is fine.
 */
export function insideScrollBox(element: Element): boolean {
  for (
    let node = element.parentElement;
    node && node !== document.body;
    node = node.parentElement
  ) {
    if (isScrollBox(node)) return true;
  }
  return false;
}

function isScrollBox(element: Element): boolean {
  const { overflowX, overflowY } = getComputedStyle(element);
  return /hidden|auto|scroll/.test(`${overflowX} ${overflowY}`);
}

/**
 * Runs an element on the JavaScript path: marks it with [data-sfx-js] (the stylesheet
 * switches it to --sfx-progress rules) and registers it with the scroll listener.
 */
function runWithScript(element: StyledElement, source: () => Target[]): () => void {
  element.setAttribute("data-sfx-js", "");
  const stop = fallback.add(element, source);
  return () => {
    stop();
    element.removeAttribute("data-sfx-js");
  };
}

/**
 * An effect whose JavaScript path only needs the element's own progress.
 * @param checkAncestors Whether a clipping ancestor forces the JavaScript path.
 */
function followScroll(
  progress: (element: StyledElement) => number,
  checkAncestors: boolean,
): Effect {
  return {
    scrollLinked: true,
    setup(element) {
      const native = supportsScrollTimeline() && !(checkAncestors && insideScrollBox(element));
      if (native) return () => {};
      return runWithScript(element, () => [{ element, progress: () => progress(element) }]);
    },
  };
}

// The progress bar uses the page's own scroll timeline, so its ancestors do not matter.
export const progressBar = followScroll(pageProgress, false);
export const parallax = followScroll((element) => throughViewport(measure(element)), true);
export const scaleOnScroll = followScroll((element) => toCentre(measure(element)), true);

/** The first child (a heading) sticks; every other child rises in as it enters. */
export const stickyReveal: Effect = {
  scrollLinked: true,
  setup(container) {
    // The children's nearest scroll box could be the container itself.
    const clipped = isScrollBox(container) || insideScrollBox(container);
    if (supportsScrollTimeline() && !clipped) return () => {};
    return runWithScript(container, () =>
      [...container.children]
        .slice(1)
        .filter((child) => child instanceof HTMLElement)
        .map((child) => ({ element: child, progress: () => entering(measure(child)) })),
    );
  },
};

/**
 * Vertical scrolling moves the first child (a row of cards) sideways. The
 * section is made tall enough to scroll the whole row; that distance depends
 * on the layout, so it is measured here and kept up to date on resize, in both
 * the CSS and the JavaScript path.
 */
export const horizontalScroll: Effect = {
  scrollLinked: true,
  setup(section) {
    const track = section.firstElementChild;
    if (!(track instanceof HTMLElement)) return undefined;

    const setDistance = () => {
      const value = `${Math.max(0, track.scrollWidth - section.clientWidth)}px`;
      if (section.style.getPropertyValue("--sfx-distance") !== value) {
        section.style.setProperty("--sfx-distance", value);
      }
    };
    setDistance();
    // Watch the row, not the section: the section's height is derived from the
    // distance, so observing it would re-trigger after every update (a
    // "ResizeObserver loop" error). The section's width follows the window.
    const resizeObserver =
      typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(setDistance);
    resizeObserver?.observe(track);
    window.addEventListener("resize", setDistance, { passive: true });

    const native = supportsScrollTimeline() && !insideScrollBox(section);
    const stopFallback = native
      ? undefined
      : runWithScript(section, () => [
          { element: section, progress: () => pinned(measure(section)) },
        ]);

    return () => {
      resizeObserver?.disconnect();
      window.removeEventListener("resize", setDistance);
      stopFallback?.();
      section.style.removeProperty("--sfx-distance");
    };
  },
};
