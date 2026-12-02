import type { ResolvedOptions } from "../options";

export type StyledElement = HTMLElement | SVGElement;

/**
 * Extra work an animation needs beyond the shared CSS: preparing the DOM
 * (splitting text, marking SVG paths) and, for a few effects, JavaScript-driven
 * motion such as counting.
 */
export interface Effect {
  /**
   * True for effects that follow the scroll position (parallax, progress bar).
   * The engine does not hide or reveal these elements; the effect runs the whole time.
   */
  scrollLinked?: boolean;
  /**
   * Prepares the element when the engine starts tracking it. Returns a function
   * that stops any running work and restores the original DOM, or nothing if the
   * element is not suitable (the animation then falls back to a plain fade).
   */
  setup(element: StyledElement): (() => void) | undefined;
  /** Starts JavaScript-driven motion when the element is revealed. */
  play?(element: StyledElement, options: ResolvedOptions, reducedMotion: boolean): void;
  /** Stops and returns to the unplayed state, so the effect can play again. */
  rewind?(element: StyledElement): void;
}
