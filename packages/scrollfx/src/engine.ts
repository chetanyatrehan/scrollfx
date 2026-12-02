import { EFFECTS, type Effect, type StyledElement } from "./effects";
import {
  type ResolvedOptions,
  readElementOptions,
  resolveGlobalOptions,
  type ScrollfxOptions,
} from "./options";

const READY_ATTRIBUTE = "data-sfx-ready";
const IN_ATTRIBUTE = "data-sfx-in";
const SELECTOR = "[data-scrollfx],[data-aos]";

interface TrackedElement {
  options: ResolvedOptions;
  effect: Effect | undefined;
  /** Undoes the effect's DOM changes and stops its timers. */
  undoEffect: (() => void) | undefined;
  /** Missing for scroll-linked effects, which are never hidden or revealed. */
  offsetObserver: IntersectionObserver | undefined;
  /** True when the engine copied `data-aos` into `data-scrollfx`, so destroy() can undo it. */
  copiedAosName: boolean;
}

interface EngineState {
  defaults: ResolvedOptions;
  /** Every element the engine has touched, including `once` elements that are already shown. */
  tracked: Map<StyledElement, TrackedElement>;
  /** One observer per offset, because IntersectionObserver margins are fixed per observer. */
  offsetObservers: Map<number, IntersectionObserver>;
  /**
   * Watches the plain viewport. It reveals elements that are fully visible but
   * can never cross the offset line (for example, a short element at the very
   * end of the page), and resets elements that leave through the bottom.
   */
  viewportObserver: IntersectionObserver;
  /**
   * For `mirror` elements: watches an area that reaches one screen above the
   * viewport, and resets elements that leave it through the top. Resetting
   * that far up means the hidden state is never seen, and an element's start
   * position (for example 50px lower for fade-up) cannot pull it back into view.
   */
  mirrorObserver: IntersectionObserver;
  mutationObserver: MutationObserver | undefined;
}

let state: EngineState | null = null;

function isStyled(element: Element): element is StyledElement {
  return element instanceof HTMLElement || element instanceof SVGElement;
}

function stopObserving(element: StyledElement, entry: TrackedElement): void {
  if (!entry.offsetObserver) return;
  entry.offsetObserver.unobserve(element);
  state?.viewportObserver.unobserve(element);
  state?.mirrorObserver.unobserve(element);
}

function prefersReducedMotion(): boolean {
  return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
}

function reveal(element: Element): void {
  // Several observers can report the same element; play it only once per entry.
  if (!isStyled(element) || element.hasAttribute(IN_ATTRIBUTE)) return;
  element.setAttribute(IN_ATTRIBUTE, "");
  const entry = state?.tracked.get(element);
  if (!entry) return;
  entry.effect?.play?.(element, entry.options, prefersReducedMotion());
  if (entry.options.once) stopObserving(element, entry);
}

function reset(element: Element): void {
  if (!isStyled(element) || !element.hasAttribute(IN_ATTRIBUTE)) return;
  element.removeAttribute(IN_ATTRIBUTE);
  state?.tracked.get(element)?.effect?.rewind?.(element);
}

function onOffsetChange(entries: IntersectionObserverEntry[]): void {
  for (const entry of entries) {
    if (entry.isIntersecting) reveal(entry.target);
  }
}

/**
 * True only when the whole element is under the viewport. A slide animation can
 * briefly move an element out of view (or behind an overflow: hidden parent)
 * while it is still on screen; that must not count as leaving.
 */
function isBelowViewport(entry: IntersectionObserverEntry): boolean {
  const viewportBottom = entry.rootBounds?.bottom ?? window.innerHeight;
  return entry.boundingClientRect.top >= viewportBottom;
}

function onViewportChange(entries: IntersectionObserverEntry[]): void {
  for (const entry of entries) {
    if (entry.intersectionRatio >= 1) {
      reveal(entry.target);
    } else if (!entry.isIntersecting && isBelowViewport(entry)) {
      // Reset so it animates again when scrolled back into view. Elements that
      // left through the top stay visible, like in AOS, unless `mirror` is on
      // (see mirrorObserver).
      reset(entry.target);
    }
  }
}

function onMirrorChange(entries: IntersectionObserverEntry[]): void {
  for (const entry of entries) {
    const areaTop = entry.rootBounds?.top ?? -window.innerHeight;
    if (!entry.isIntersecting && entry.boundingClientRect.bottom <= areaTop) {
      reset(entry.target);
    }
  }
}

function getOffsetObserver(current: EngineState, offset: number): IntersectionObserver {
  let observer = current.offsetObservers.get(offset);
  if (!observer) {
    observer = new IntersectionObserver(onOffsetChange, {
      rootMargin: `0px 0px ${-offset}px 0px`,
    });
    current.offsetObservers.set(offset, observer);
  }
  return observer;
}

function track(element: Element): void {
  if (!state || !isStyled(element) || state.tracked.has(element)) return;

  const aosName = element.getAttribute("data-aos");
  const copiedAosName = !element.hasAttribute("data-scrollfx") && aosName !== null;
  if (copiedAosName) element.setAttribute("data-scrollfx", aosName);

  const options = readElementOptions(element, state.defaults);
  element.style.setProperty("--sfx-duration", `${options.duration}ms`);
  element.style.setProperty("--sfx-delay", `${options.delay}ms`);
  element.style.setProperty("--sfx-easing", options.easing);

  const effect = EFFECTS[element.getAttribute("data-scrollfx") ?? ""];
  const undoEffect = effect?.setup(element);
  // Scroll-linked effects run continuously, so they are never hidden or revealed.
  const offsetObserver = effect?.scrollLinked
    ? undefined
    : getOffsetObserver(state, options.offset);

  state.tracked.set(element, {
    options,
    // An effect that declined the element (no text, no number) adds nothing; the CSS fade still runs.
    effect: undoEffect ? effect : undefined,
    undoEffect,
    offsetObserver,
    copiedAosName,
  });
  if (offsetObserver) {
    offsetObserver.observe(element);
    state.viewportObserver.observe(element);
    if (options.mirror && !options.once) state.mirrorObserver.observe(element);
  }
}

/** Forgets an element. With `restore`, also removes everything the engine added to it. */
function untrack(element: Element, restore: boolean): void {
  if (!state || !isStyled(element)) return;
  const entry = state.tracked.get(element);
  if (!entry) return;

  stopObserving(element, entry);
  state.tracked.delete(element);
  entry.undoEffect?.();

  if (restore) {
    element.removeAttribute(IN_ATTRIBUTE);
    element.style.removeProperty("--sfx-duration");
    element.style.removeProperty("--sfx-delay");
    element.style.removeProperty("--sfx-easing");
    if (entry.copiedAosName) element.removeAttribute("data-scrollfx");
  }
}

function forEachMatch(node: Node, callback: (element: Element) => void): void {
  if (!(node instanceof Element)) return;
  if (node.matches(SELECTOR)) callback(node);
  for (const element of node.querySelectorAll(SELECTOR)) callback(element);
}

function onMutations(records: MutationRecord[]): void {
  for (const record of records) {
    for (const node of record.addedNodes) forEachMatch(node, track);
    for (const node of record.removedNodes) {
      forEachMatch(node, (element) => {
        // A node that was only moved is still in the document; keep tracking it.
        if (!element.isConnected) untrack(element, false);
      });
    }
  }
}

/**
 * Starts animating every `[data-scrollfx]` and `[data-aos]` element on the page.
 *
 * Elements added to the page later are picked up automatically. Calling `init()`
 * again restarts with the new options. Does nothing during server-side rendering
 * or in browsers without IntersectionObserver, where content is simply shown.
 *
 * @example
 * init({ duration: 600, once: true });
 */
export function init(options: ScrollfxOptions = {}): void {
  if (typeof document === "undefined" || typeof IntersectionObserver === "undefined") return;
  destroy();

  state = {
    defaults: resolveGlobalOptions(options),
    tracked: new Map(),
    offsetObservers: new Map(),
    viewportObserver: new IntersectionObserver(onViewportChange, { threshold: [0, 1] }),
    mirrorObserver: new IntersectionObserver(onMirrorChange, { rootMargin: "100% 0px 0px 0px" }),
    mutationObserver:
      typeof MutationObserver === "undefined" ? undefined : new MutationObserver(onMutations),
  };

  document.documentElement.setAttribute(READY_ATTRIBUTE, "");
  refresh();
  state.mutationObserver?.observe(document.documentElement, { childList: true, subtree: true });
}

/**
 * Looks for elements the engine has not seen yet. New elements are found
 * automatically, so this is only needed in browsers without MutationObserver.
 */
export function refresh(): void {
  if (!state) return;
  for (const element of document.querySelectorAll(SELECTOR)) track(element);
}

/** Stops all observers and restores every element to its original state. */
export function destroy(): void {
  if (!state) return;
  for (const element of [...state.tracked.keys()]) untrack(element, true);
  for (const observer of state.offsetObservers.values()) observer.disconnect();
  state.viewportObserver.disconnect();
  state.mirrorObserver.disconnect();
  state.mutationObserver?.disconnect();
  document.documentElement.removeAttribute(READY_ATTRIBUTE);
  state = null;
}
