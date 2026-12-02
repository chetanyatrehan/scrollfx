import { afterEach, describe, expect, it } from "vitest";
import { byDiagonal, gridWave, stagger } from "../src/effects/group";
import { DEFAULT_OPTIONS } from "../src/options";

function list(count: number): HTMLElement {
  const container = document.createElement("ul");
  for (let i = 0; i < count; i++) container.append(document.createElement("li"));
  document.body.append(container);
  return container;
}

const indexes = (container: HTMLElement) =>
  [...container.children].map((child) => (child as HTMLElement).style.getPropertyValue("--sfx-i"));

/** Gives each element a fake rendered position, since jsdom does no layout. */
function placeAt(element: Element, top: number, left: number): void {
  element.getBoundingClientRect = () => ({ top, left }) as DOMRect;
}

afterEach(() => {
  document.body.innerHTML = "";
});

describe("stagger", () => {
  it("numbers children in document order when played", () => {
    const container = list(4);
    stagger.setup(container);
    stagger.play?.(container, DEFAULT_OPTIONS, false);
    expect(indexes(container)).toEqual(["0", "1", "2", "3"]);
  });

  it("derives the gap from the duration by default", () => {
    const container = list(2);
    stagger.play?.(container, { ...DEFAULT_OPTIONS, duration: 1000 }, false);
    expect(container.style.getPropertyValue("--sfx-gap")).toBe("200ms");
  });

  it("uses the stagger option when given", () => {
    const container = list(2);
    stagger.play?.(container, { ...DEFAULT_OPTIONS, stagger: 75 }, false);
    expect(container.style.getPropertyValue("--sfx-gap")).toBe("75ms");
  });

  it("counts children added after setup", () => {
    const container = list(2);
    stagger.setup(container);
    container.append(document.createElement("li"));
    stagger.play?.(container, DEFAULT_OPTIONS, false);
    expect(indexes(container)).toEqual(["0", "1", "2"]);
  });

  it("undo removes the variables it set", () => {
    const container = list(2);
    const undo = stagger.setup(container);
    stagger.play?.(container, DEFAULT_OPTIONS, false);
    undo?.();
    expect(container.getAttribute("style")).toBeFalsy();
    expect(indexes(container)).toEqual(["", ""]);
  });
});

describe("grid-wave", () => {
  it("numbers a 3 x 2 grid by row + column", () => {
    const container = list(6);
    [...container.children].forEach((cell, i) => {
      placeAt(cell, Math.floor(i / 3) * 50, (i % 3) * 50);
    });
    expect(byDiagonal([...container.children] as HTMLElement[])).toEqual([0, 1, 2, 1, 2, 3]);

    gridWave.play?.(container, DEFAULT_OPTIONS, false);
    expect(indexes(container)).toEqual(["0", "1", "2", "1", "2", "3"]);
  });

  it("treats a single row as plain order", () => {
    const container = list(3);
    [...container.children].forEach((cell, i) => {
      placeAt(cell, 0, i * 80);
    });
    expect(byDiagonal([...container.children] as HTMLElement[])).toEqual([0, 1, 2]);
  });
});
