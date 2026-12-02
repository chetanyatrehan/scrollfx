import type { Effect, StyledElement } from "./types";

/**
 * Group effects animate the children of a container one after another.
 * JavaScript only numbers the children (--sfx-i) and sets the gap (--sfx-gap);
 * the stylesheet turns those into staggered animation delays.
 */
type Ordering = (children: HTMLElement[]) => number[];

/** Document order: 0, 1, 2, ... */
const inOrder: Ordering = (children) => children.map((_, index) => index);

/**
 * Diagonal order for grids: row + column, so the animation spreads from the top
 * left corner like a wave. Rows and columns come from the rendered positions,
 * which works for CSS grid, flex-wrap and floats alike.
 */
export const byDiagonal: Ordering = (children) => {
  const boxes = children.map((child) => child.getBoundingClientRect());
  const rows = [...new Set(boxes.map((box) => Math.round(box.top)))].sort((a, b) => a - b);
  const columns = [...new Set(boxes.map((box) => Math.round(box.left)))].sort((a, b) => a - b);
  return boxes.map(
    (box) => rows.indexOf(Math.round(box.top)) + columns.indexOf(Math.round(box.left)),
  );
};

function childElements(container: StyledElement): HTMLElement[] {
  return [...container.children].filter((child) => child instanceof HTMLElement);
}

function clear(container: StyledElement): void {
  container.style.removeProperty("--sfx-gap");
  for (const child of childElements(container)) child.style.removeProperty("--sfx-i");
}

/**
 * @param order How children are numbered.
 * @param gapShare Default gap between items as a share of the duration.
 */
export function group(order: Ordering, gapShare: number): Effect {
  return {
    setup(container) {
      return () => clear(container);
    },

    // Children are numbered when the group is revealed, not at setup, so items
    // added later and layout changes (a grid that reflows on resize) are counted.
    play(container, options) {
      const gap = options.stagger ?? Math.round(options.duration * gapShare);
      container.style.setProperty("--sfx-gap", `${gap}ms`);

      const children = childElements(container);
      const indexes = order(children);
      children.forEach((child, position) => {
        child.style.setProperty("--sfx-i", String(indexes[position] ?? position));
      });
    },
  };
}

export const stagger = group(inOrder, 0.2);
export const cascade = group(inOrder, 0.19);
export const gridWave = group(byDiagonal, 0.09);
