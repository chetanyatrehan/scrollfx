import { wrapText } from "./text";
import type { Effect, StyledElement } from "./types";

interface TypewriterState {
  typed: HTMLSpanElement;
  characters: string[];
  timer: ReturnType<typeof setTimeout> | undefined;
}

const states = new WeakMap<StyledElement, TypewriterState>();

/** At the default 900 ms duration, one character every 75 ms. */
const CHARACTER_SHARE = 1 / 12;

function stop(state: TypewriterState): void {
  clearTimeout(state.timer);
  state.timer = undefined;
}

/**
 * Types the text one character at a time. Changing text over time is not
 * something CSS can do for proportional fonts, so this effect uses a timer.
 */
export const typewriter: Effect = {
  setup(element) {
    const wrapped = wrapText(element);
    if (!wrapped) return undefined;

    const typed = document.createElement("span");
    const caret = document.createElement("span");
    caret.className = "sfx-caret";
    wrapped.visual.append(typed, caret);

    // Array.from splits by code point, so emoji are not cut in half.
    const state: TypewriterState = {
      typed,
      characters: Array.from(wrapped.text),
      timer: undefined,
    };
    states.set(element, state);

    return () => {
      stop(state);
      states.delete(element);
      element.removeAttribute("data-sfx-typed");
      wrapped.restore();
    };
  },

  play(element, options, reducedMotion) {
    const state = states.get(element);
    if (!state) return;
    stop(state);

    const { typed, characters } = state;
    if (reducedMotion) {
      typed.textContent = characters.join("");
      element.setAttribute("data-sfx-typed", "");
      return;
    }

    const step = options.duration * CHARACTER_SHARE;
    let count = 0;
    const tick = () => {
      count += 1;
      typed.textContent = characters.slice(0, count).join("");
      if (count < characters.length) {
        state.timer = setTimeout(tick, step);
      } else {
        state.timer = undefined;
        element.setAttribute("data-sfx-typed", "");
      }
    };
    typed.textContent = "";
    state.timer = setTimeout(tick, options.delay);
  },

  rewind(element) {
    const state = states.get(element);
    if (!state) return;
    stop(state);
    state.typed.textContent = "";
    element.removeAttribute("data-sfx-typed");
  },
};
