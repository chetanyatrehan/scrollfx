import { counter } from "./counter";
import { lineDraw } from "./line-draw";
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
};

export type { Effect, StyledElement } from "./types";
