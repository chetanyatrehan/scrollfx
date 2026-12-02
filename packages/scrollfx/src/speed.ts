/** Named speeds accepted by `data-scrollfx-speed`, in milliseconds. */
export const SPEED_PRESETS = {
  "very-fast": 300,
  fast: 500,
  normal: 900,
  slow: 1500,
  "very-slow": 2500,
} as const;

export type SpeedPreset = keyof typeof SPEED_PRESETS;

/** Shortest and longest duration scrollfx will use, in milliseconds. */
export const MIN_DURATION = 100;
export const MAX_DURATION = 3000;

function isSpeedPreset(value: string): value is SpeedPreset {
  // An own-property check, so names like "toString" are not treated as presets.
  return Object.prototype.hasOwnProperty.call(SPEED_PRESETS, value);
}

/**
 * Turns a duration from user input into milliseconds.
 *
 * Accepts a number, a numeric string (`"500"`) or a named speed (`"fast"`).
 * Values are clamped to 100–3000 ms. Anything unreadable returns `fallback`,
 * so a typo in an HTML attribute never breaks the page.
 *
 * @example
 * resolveDuration("fast", 900); // 500
 * resolveDuration("5000", 900); // 3000
 * resolveDuration("quick", 900); // 900
 */
export function resolveDuration(value: number | string | null | undefined, fallback: number): number {
  if (value === null || value === undefined) return fallback;

  const text = typeof value === "string" ? value.trim() : value;
  if (typeof text === "string" && isSpeedPreset(text)) return SPEED_PRESETS[text];

  // Number("") is 0, so empty strings must be rejected before converting.
  if (text === "") return fallback;
  const ms = Number(text);
  if (!Number.isFinite(ms)) return fallback;

  return Math.min(MAX_DURATION, Math.max(MIN_DURATION, ms));
}
