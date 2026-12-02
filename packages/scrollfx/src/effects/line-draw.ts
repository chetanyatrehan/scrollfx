import type { Effect } from "./types";

const SHAPES = "path,line,polyline,polygon,circle,ellipse,rect";

/**
 * Draws SVG strokes. Setting pathLength="1" lets the stylesheet animate
 * stroke-dashoffset from 1 to 0 for any shape, without measuring each path in
 * JavaScript. Shapes that already have a pathLength are left as they are.
 */
export const lineDraw: Effect = {
  setup(element) {
    const shapes = element.matches(SHAPES) ? [element] : [...element.querySelectorAll(SHAPES)];
    const marked = shapes.filter((shape) => !shape.hasAttribute("pathLength"));
    for (const shape of marked) shape.setAttribute("pathLength", "1");

    return () => {
      for (const shape of marked) shape.removeAttribute("pathLength");
    };
  },
};
