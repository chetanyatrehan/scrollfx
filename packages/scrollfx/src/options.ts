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
  /** Distance in px from the bottom of the viewport at which the animation starts. Default: 120. */
  offset?: number;
}

export interface ResolvedOptions {
  duration: number;
  delay: number;
  easing: string;
  once: boolean;
  offset: number;
}

export const DEFAULT_OPTIONS: ResolvedOptions = {
  duration: SPEED_PRESETS.normal,
  delay: 0,
  easing: EASINGS.smooth,
  once: false,
  offset: 120,
};

const MAX_DELAY = 3000;

function toFiniteNumber(value: number | string | null | undefined): number | undefined {
  if (value === null || value === undefined) return undefined;
  if (typeof value === "string" && value.trim() === "") return undefined;
  const number = Number(value);
  return Number.isFinite(number) ? number : undefined;
}

function resolveDelay(value: number | string | null | undefined, fallback: number): number {
  const ms = toFiniteNumber(value);
  return ms === undefined ? fallback : Math.min(MAX_DELAY, Math.max(0, ms));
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
    delay: resolveDelay(options.delay, DEFAULT_OPTIONS.delay),
    easing: resolveEasing(options.easing, DEFAULT_OPTIONS.easing),
    once: typeof options.once === "boolean" ? options.once : DEFAULT_OPTIONS.once,
    offset: resolveOffset(options.offset, DEFAULT_OPTIONS.offset),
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
    delay: resolveDelay(readAttribute(element, "delay"), defaults.delay),
    easing: resolveEasing(readAttribute(element, "easing"), defaults.easing),
    once: resolveBoolean(readAttribute(element, "once"), defaults.once),
    offset: resolveOffset(readAttribute(element, "offset"), defaults.offset),
  };
}
