import { wrapText } from "./text";
import type { Effect, StyledElement } from "./types";

interface ParsedNumber {
  prefix: string;
  target: number;
  suffix: string;
  decimals: number;
  grouped: boolean;
}

interface CounterState {
  visual: HTMLSpanElement;
  number: ParsedNumber;
  timer: ReturnType<typeof setTimeout> | undefined;
  frame: number | undefined;
}

const states = new WeakMap<StyledElement, CounterState>();

/** The first number in the text, e.g. "1,250" in "Over 1,250 users". */
const NUMBER = /-?\d[\d,]*(?:\.\d+)?/;

export function parseNumber(text: string): ParsedNumber | undefined {
  const match = NUMBER.exec(text);
  if (!match) return undefined;
  const digits = match[0];
  return {
    prefix: text.slice(0, match.index),
    target: Number(digits.replaceAll(",", "")),
    suffix: text.slice(match.index + digits.length),
    decimals: digits.split(".")[1]?.length ?? 0,
    grouped: digits.includes(","),
  };
}

/** Formats `value` the way the original number was written (decimals, thousands commas). */
export function formatNumber(number: ParsedNumber, value: number): string {
  const digits = number.grouped
    ? value.toLocaleString("en-US", {
        minimumFractionDigits: number.decimals,
        maximumFractionDigits: number.decimals,
      })
    : value.toFixed(number.decimals);
  return number.prefix + digits + number.suffix;
}

const easeOutCubic = (progress: number) => 1 - (1 - progress) ** 3;

function stop(state: CounterState): void {
  clearTimeout(state.timer);
  if (state.frame !== undefined) cancelAnimationFrame(state.frame);
  state.timer = undefined;
  state.frame = undefined;
}

/**
 * Counts from 0 up to the number written in the element. Text around the number
 * is kept, so "Over 1,250 users" counts as "Over 0 users" ... "Over 1,250 users".
 */
export const counter: Effect = {
  setup(element) {
    const original = element.textContent ?? "";
    const number = parseNumber(original);
    if (!number) return undefined;
    const wrapped = wrapText(element);
    if (!wrapped) return undefined;

    const state: CounterState = {
      visual: wrapped.visual,
      number,
      timer: undefined,
      frame: undefined,
    };
    wrapped.visual.textContent = formatNumber(number, 0);
    states.set(element, state);

    return () => {
      stop(state);
      states.delete(element);
      wrapped.restore();
    };
  },

  play(element, options, reducedMotion) {
    const state = states.get(element);
    if (!state) return;
    stop(state);

    const { visual, number } = state;
    if (reducedMotion) {
      visual.textContent = formatNumber(number, number.target);
      return;
    }

    const run = () => {
      const start = performance.now();
      const frame = (now: number) => {
        const progress = Math.min(1, (now - start) / options.duration);
        visual.textContent = formatNumber(number, number.target * easeOutCubic(progress));
        state.frame = progress < 1 ? requestAnimationFrame(frame) : undefined;
      };
      state.frame = requestAnimationFrame(frame);
    };
    state.timer = setTimeout(run, options.delay);
  },

  rewind(element) {
    const state = states.get(element);
    if (!state) return;
    stop(state);
    state.visual.textContent = formatNumber(state.number, 0);
  },
};
