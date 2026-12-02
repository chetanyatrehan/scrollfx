import type { Effect, StyledElement } from "./types";

export interface WrappedText {
  /** Hidden from screen readers; effects animate or rewrite this copy. */
  visual: HTMLSpanElement;
  text: string;
  restore: () => void;
}

/**
 * Replaces an element's plain text with two copies: one for screen readers, and
 * one hidden from them that effects are free to split or rewrite. This way a
 * screen reader reads "Hello", not "H, e, l, l, o" or a half-typed word.
 *
 * Only elements that contain nothing but text are changed. Splitting nested
 * markup (links, bold text) safely is out of scope, so those are left alone.
 */
export function wrapText(element: StyledElement): WrappedText | undefined {
  if (!(element instanceof HTMLElement) || element.children.length > 0) return undefined;
  const text = element.textContent ?? "";
  if (text.trim() === "") return undefined;

  const reader = document.createElement("span");
  reader.className = "sfx-sr";
  reader.textContent = text;

  const visual = document.createElement("span");
  visual.className = "sfx-visual";
  visual.setAttribute("aria-hidden", "true");

  element.replaceChildren(reader, visual);
  return {
    visual,
    text,
    restore: () => {
      element.textContent = text;
    },
  };
}

function piece(text: string, index: number): HTMLSpanElement {
  const span = document.createElement("span");
  span.className = "sfx-piece";
  span.textContent = text;
  // CSS multiplies this index by the step to stagger each piece.
  span.style.setProperty("--sfx-i", String(index));
  return span;
}

/**
 * Splits text into letters or words. The motion is pure CSS: each piece gets an
 * index and the stylesheet turns it into a staggered animation delay.
 */
export function splitText(mode: "letters" | "words"): Effect {
  return {
    setup(element) {
      const wrapped = wrapText(element);
      if (!wrapped) return undefined;

      let index = 0;
      wrapped.text
        .trim()
        .split(/\s+/)
        .forEach((word, position) => {
          if (position > 0) wrapped.visual.append(" ");
          if (mode === "words") {
            wrapped.visual.append(piece(word, index++));
            return;
          }
          // Letters of one word stay in a group so a line never breaks mid-word.
          const group = document.createElement("span");
          group.className = "sfx-word";
          for (const letter of word) group.append(piece(letter, index++));
          wrapped.visual.append(group);
        });

      return wrapped.restore;
    },
  };
}
