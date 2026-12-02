import { counter } from "./counter";
import { cascade, gridWave, stagger } from "./group";
import { lineDraw } from "./line-draw";
import { horizontalScroll, parallax, progressBar, scaleOnScroll, stickyReveal } from "./scroll";
import { splitText } from "./text";
import type { Effect } from "./types";
import { typewriter } from "./typewriter";

/** Animations that need more than the shared CSS. All others are CSS only. */
export const EFFECTS: Readonly<Record<string, Effect>> = {
  "text-letters": splitText("letters"),
  "text-words": splitText("words"),
  typewriter,
  counter,
  "line-draw": lineDraw,
  stagger,
  cascade,
  "grid-wave": gridWave,
  parallax,
  "progress-bar": progressBar,
  "scale-on-scroll": scaleOnScroll,
  "sticky-reveal": stickyReveal,
  "horizontal-scroll": horizontalScroll,
};

export type { Effect, StyledElement } from "./types";
