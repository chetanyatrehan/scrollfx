/**
 * Named easings accepted by `data-scrollfx-easing` and `init({ easing })`.
 * Includes every easing name AOS accepts, plus `smooth` (the default) and `bounce`.
 */
export const EASINGS = {
  smooth: "cubic-bezier(0.2, 0.7, 0.2, 1)",
  bounce: "cubic-bezier(0.3, 1.4, 0.5, 1)",
  linear: "linear",
  ease: "ease",
  "ease-in": "ease-in",
  "ease-out": "ease-out",
  "ease-in-out": "ease-in-out",
  "ease-in-back": "cubic-bezier(0.6, -0.28, 0.735, 0.045)",
  "ease-out-back": "cubic-bezier(0.175, 0.885, 0.32, 1.275)",
  "ease-in-out-back": "cubic-bezier(0.68, -0.55, 0.265, 1.55)",
  "ease-in-sine": "cubic-bezier(0.47, 0, 0.745, 0.715)",
  "ease-out-sine": "cubic-bezier(0.39, 0.575, 0.565, 1)",
  "ease-in-out-sine": "cubic-bezier(0.445, 0.05, 0.55, 0.95)",
  "ease-in-quad": "cubic-bezier(0.55, 0.085, 0.68, 0.53)",
  "ease-out-quad": "cubic-bezier(0.25, 0.46, 0.45, 0.94)",
  "ease-in-out-quad": "cubic-bezier(0.455, 0.03, 0.515, 0.955)",
  "ease-in-cubic": "cubic-bezier(0.55, 0.055, 0.675, 0.19)",
  "ease-out-cubic": "cubic-bezier(0.215, 0.61, 0.355, 1)",
  "ease-in-out-cubic": "cubic-bezier(0.645, 0.045, 0.355, 1)",
  "ease-in-quart": "cubic-bezier(0.895, 0.03, 0.685, 0.22)",
  "ease-out-quart": "cubic-bezier(0.165, 0.84, 0.44, 1)",
  "ease-in-out-quart": "cubic-bezier(0.77, 0, 0.175, 1)",
} as const;

export type EasingName = keyof typeof EASINGS;

const CUSTOM_EASING = /^(cubic-bezier|steps|linear)\(/;

/**
 * Turns an easing name or CSS timing function into a CSS timing function.
 *
 * Custom functions such as `cubic-bezier(0.4, 0, 0.2, 1)` are accepted only when
 * the browser confirms they are valid, so a malformed value cannot leave an
 * element stuck in its hidden state. Anything else returns `fallback`.
 */
export function resolveEasing(value: string | null | undefined, fallback: string): string {
  if (value === null || value === undefined) return fallback;
  const text = value.trim();

  if (Object.hasOwn(EASINGS, text)) return EASINGS[text as EasingName];

  const isValidCustom =
    CUSTOM_EASING.test(text) &&
    typeof CSS !== "undefined" &&
    typeof CSS.supports === "function" &&
    CSS.supports("transition-timing-function", text);

  return isValidCustom ? text : fallback;
}
