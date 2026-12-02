import {
  type AnimationName,
  AOS_ANIMATIONS,
  GROUP_ANIMATIONS,
  MODERN_ANIMATIONS,
  SCROLL_ANIMATIONS,
} from "@chetanyatrehan/scrollfx";

export interface Category {
  title: string;
  note: string;
  names: readonly AnimationName[];
}

const aos = (prefix: string) => AOS_ANIMATIONS.filter((name) => name.startsWith(prefix));

export const CATEGORIES: Category[] = [
  { title: "Fade", note: "AOS-compatible", names: aos("fade") },
  { title: "Zoom", note: "AOS-compatible", names: aos("zoom") },
  { title: "Slide", note: "AOS-compatible", names: aos("slide") },
  { title: "Flip", note: "AOS-compatible", names: aos("flip") },
  { title: "New", note: "Not in AOS", names: MODERN_ANIMATIONS },
  { title: "Group", note: "On a container", names: GROUP_ANIMATIONS },
  { title: "Scroll-linked", note: "Follow the scroll", names: SCROLL_ANIMATIONS },
];

export const ALL_ANIMATIONS: AnimationName[] = CATEGORIES.flatMap((category) => [
  ...category.names,
]);

/** One line on what each animation does, shown on the animations page. */
export const DESCRIPTIONS: Record<AnimationName, string> = {
  fade: "Fades in where it stands.",
  "fade-up": "Fades in while rising 50px.",
  "fade-down": "Fades in while dropping 50px.",
  "fade-left": "Fades in while moving in from the right.",
  "fade-right": "Fades in while moving in from the left.",
  "fade-up-right": "Fades in on a diagonal, up and to the right.",
  "fade-up-left": "Fades in on a diagonal, up and to the left.",
  "fade-down-right": "Fades in on a diagonal, down and to the right.",
  "fade-down-left": "Fades in on a diagonal, down and to the left.",
  "zoom-in": "Grows from 60% while fading in.",
  "zoom-in-up": "Grows from 60% while rising.",
  "zoom-in-down": "Grows from 60% while dropping.",
  "zoom-in-left": "Grows from 60% while moving in from the right.",
  "zoom-in-right": "Grows from 60% while moving in from the left.",
  "zoom-out": "Shrinks from 140% while fading in.",
  "zoom-out-up": "Shrinks from 140% while rising.",
  "zoom-out-down": "Shrinks from 140% while dropping.",
  "zoom-out-left": "Shrinks from 140% while moving in from the right.",
  "zoom-out-right": "Shrinks from 140% while moving in from the left.",
  "slide-up": "Slides up by its own height. No fade.",
  "slide-down": "Slides down by its own height. No fade.",
  "slide-left": "Slides in from the right by its own width.",
  "slide-right": "Slides in from the left by its own width.",
  "flip-up": "Turns up into place on its horizontal axis.",
  "flip-down": "Turns down into place on its horizontal axis.",
  "flip-left": "Turns into place on its vertical axis, from the left.",
  "flip-right": "Turns into place on its vertical axis, from the right.",
  "blur-in": "Comes into focus from a blur.",
  "reveal-up": "A curtain uncovers it from the bottom.",
  "reveal-down": "A curtain uncovers it from the top.",
  "reveal-left": "A curtain uncovers it from the right.",
  "reveal-right": "A curtain uncovers it from the left.",
  "circle-reveal": "A circle opens from the centre.",
  "rotate-in": "Turns upright while growing in.",
  "skew-in": "Straightens out while rising.",
  "tilt-3d": "Leans back in 3D, then stands up.",
  "bounce-in": "Grows past its size, then settles.",
  "text-letters": "Text rises in one letter at a time.",
  "text-words": "Text rises in one word at a time.",
  typewriter: "Text is typed out, with a caret.",
  counter: "The first number counts up from zero.",
  "line-draw": "SVG strokes draw themselves.",
  stagger: "Children rise in one after another.",
  cascade: "Children swing in like a staircase.",
  "grid-wave": "Grid items pop in on a diagonal wave.",
  parallax: "Drifts at its own speed as the page scrolls.",
  "progress-bar": "A bar that fills as the page scrolls.",
  "scale-on-scroll": "Grows to full size as it reaches the centre.",
  "sticky-reveal": "A heading sticks while the items below rise in.",
  "horizontal-scroll": "Scrolling down moves a row sideways.",
};

/** What kind of sample the playground shows for an animation. */
export type SampleKind = "card" | "text" | "counter" | "line" | "list" | "grid" | "scroll";

export function sampleKind(name: AnimationName): SampleKind {
  if (name === "text-letters" || name === "text-words" || name === "typewriter") return "text";
  if (name === "counter") return "counter";
  if (name === "line-draw") return "line";
  if (name === "grid-wave") return "grid";
  if (name === "stagger" || name === "cascade") return "list";
  if ((SCROLL_ANIMATIONS as readonly string[]).includes(name)) return "scroll";
  return "card";
}
