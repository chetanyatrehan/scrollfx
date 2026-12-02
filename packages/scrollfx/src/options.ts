import { EASINGS, type EasingName, resolveEasing } from "./easing";
import { resolveDuration, SPEED_PRESETS, type SpeedPreset } from "./speed";

/** Options for `init()`. Each one can be overridden per element with a data attribute. */
export interface ScrollfxOptions {
  /** Animation length in ms (100–3000) or a named speed. Default: 900. */
  duration?: number | SpeedPreset;
  /** Wait before animating, in ms (0–3000). Default: 0. */
  delay?: number;
  /** Named easing or CSS timing function. Default: `"smooth"`. */
  easing?: EasingName | (string & {});
  /** Animate only the first time the element enters the viewport. Default: false. */
  once?: boolean;
  /**
   * Also animate again when scrolling back up. An element resets once it is a
   * full screen above the viewport, so the reset is never seen. Default: false.
   */
  mirror?: boolean;
  /** Distance in px from the bottom of the viewport at which the animation starts. Default: 120. */
  offset?: number;
  /**
   * Gap in ms (0–1000) between items of a group effect (`stagger`, `cascade`,
   * `grid-wave`). Default: a share of the duration that suits each effect.
   */
  stagger?: number;
}

export interface ResolvedOptions {
  duration: number;
  delay: number;
  easing: string;
  once: boolean;
  mirror: boolean;
  offset: number;
  /** `null` means each group effect picks its own gap from the duration. */
  stagger: number | null;
}

export const DEFAULT_OPTIONS: ResolvedOptions = {
  duration: SPEED_PRESETS.normal,
  delay: 0,
  easing: EASINGS.smooth,
  once: false,
  mirror: false,
  offset: 120,
  stagger: null,
};

const MAX_DELAY = 3000;
const MAX_STAGGER = 1000;

function toFiniteNumber(value: number | string | null | undefined): number | undefined {
  if (value === null || value === undefined) return undefined;
  if (typeof value === "string" && value.trim() === "") return undefined;
  const number = Number(value);
  return Number.isFinite(number) ? number : undefined;
}

/** Clamps a readable number to 0–max, or returns `fallback` when it cannot be read. */
function clampOr<Fallback extends number | null>(
  value: number | string | null | undefined,
  max: number,
  fallback: Fallback,
): number | Fallback {
  const ms = toFiniteNumber(value);
  return ms === undefined ? fallback : Math.min(max, Math.max(0, ms));
}

function resolveOffset(value: number | string | null | undefined, fallback: number): number {
  return toFiniteNumber(value) ?? fallback;
}

/** `data-x-once` and `data-x-once="true"` mean true; `"false"` means false. */
function resolveBoolean(value: string | null, fallback: boolean): boolean {
  if (value === null) return fallback;
  const text = value.trim().toLowerCase();
  if (text === "" || text === "true") return true;
  if (text === "false") return false;
  return fallback;
}

/** Merges `init()` options over the defaults, ignoring invalid values. */
export function resolveGlobalOptions(options: ScrollfxOptions = {}): ResolvedOptions {
  return {
    duration: resolveDuration(options.duration, DEFAULT_OPTIONS.duration),
    delay: clampOr(options.delay, MAX_DELAY, DEFAULT_OPTIONS.delay),
    easing: resolveEasing(options.easing, DEFAULT_OPTIONS.easing),
    once: typeof options.once === "boolean" ? options.once : DEFAULT_OPTIONS.once,
    mirror: typeof options.mirror === "boolean" ? options.mirror : DEFAULT_OPTIONS.mirror,
    offset: resolveOffset(options.offset, DEFAULT_OPTIONS.offset),
    stagger: clampOr(options.stagger, MAX_STAGGER, DEFAULT_OPTIONS.stagger),
  };
}

/** Reads `data-scrollfx-<name>`, falling back to the AOS spelling `data-aos-<name>`. */
function readAttribute(element: Element, name: string): string | null {
  return element.getAttribute(`data-scrollfx-${name}`) ?? element.getAttribute(`data-aos-${name}`);
}

/**
 * Resolves the options for one element. Attributes win over `defaults`.
 * For duration, an explicit `-duration` wins over a named `-speed`.
 */
export function readElementOptions(element: Element, defaults: ResolvedOptions): ResolvedOptions {
  const speed = resolveDuration(element.getAttribute("data-scrollfx-speed"), defaults.duration);

  return {
    duration: resolveDuration(readAttribute(element, "duration"), speed),
    delay: clampOr(readAttribute(element, "delay"), MAX_DELAY, defaults.delay),
    easing: resolveEasing(readAttribute(element, "easing"), defaults.easing),
    once: resolveBoolean(readAttribute(element, "once"), defaults.once),
    mirror: resolveBoolean(readAttribute(element, "mirror"), defaults.mirror),
    offset: resolveOffset(readAttribute(element, "offset"), defaults.offset),
    stagger: clampOr(element.getAttribute("data-scrollfx-stagger"), MAX_STAGGER, defaults.stagger),
  };
}
