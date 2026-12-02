/**
 * Reveal animations that share their names with AOS, so existing
 * `data-aos="..."` markup keeps working after switching.
 */
export const AOS_ANIMATIONS = [
  "fade",
  "fade-up",
  "fade-down",
  "fade-left",
  "fade-right",
  "fade-up-right",
  "fade-up-left",
  "fade-down-right",
  "fade-down-left",
  "zoom-in",
  "zoom-in-up",
  "zoom-in-down",
  "zoom-in-left",
  "zoom-in-right",
  "zoom-out",
  "zoom-out-up",
  "zoom-out-down",
  "zoom-out-left",
  "zoom-out-right",
  "slide-up",
  "slide-down",
  "slide-left",
  "slide-right",
  "flip-up",
  "flip-down",
  "flip-left",
  "flip-right",
] as const;

/** Animations AOS does not have. */
export const MODERN_ANIMATIONS = [
  "blur-in",
  "reveal-up",
  "reveal-down",
  "reveal-left",
  "reveal-right",
  "circle-reveal",
  "rotate-in",
  "skew-in",
  "tilt-3d",
  "bounce-in",
  "text-letters",
  "text-words",
  "typewriter",
  "counter",
  "line-draw",
] as const;

/** Put on a container; its children animate one after another. */
export const GROUP_ANIMATIONS = ["stagger", "cascade", "grid-wave"] as const;

/** Follow the scroll position continuously instead of playing once. */
export const SCROLL_ANIMATIONS = [
  "parallax",
  "progress-bar",
  "scale-on-scroll",
  "sticky-reveal",
  "horizontal-scroll",
] as const;

export type AnimationName =
  | (typeof AOS_ANIMATIONS)[number]
  | (typeof MODERN_ANIMATIONS)[number]
  | (typeof GROUP_ANIMATIONS)[number]
  | (typeof SCROLL_ANIMATIONS)[number];
