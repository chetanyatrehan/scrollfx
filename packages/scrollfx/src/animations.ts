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

export type AnimationName = (typeof AOS_ANIMATIONS)[number];
