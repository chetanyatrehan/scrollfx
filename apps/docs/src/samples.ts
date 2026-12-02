import type { AnimationName } from "@chetanyatrehan/scrollfx";
import { sampleKind } from "./catalog";
import { h, svg } from "./dom";

export type SampleSize = "mini" | "full";

/**
 * Builds the element that shows one animation. Each call returns a fresh
 * element; the scrollfx engine picks it up when it is added to the page, the
 * same way it would on any site.
 */
export function sample(name: AnimationName, ms: number, size: SampleSize): HTMLElement {
  const full = size === "full";
  const timing = { "data-scrollfx": name, "data-scrollfx-duration": String(ms) };

  switch (sampleKind(name)) {
    case "text":
      return h("p", { class: "sample-text", ...timing }, full ? "Hello, I build things." : "Hello");
    case "counter":
      return h("p", { class: "sample-number", ...timing }, full ? "1,250" : "250");
    case "line": {
      const drawing = svg(
        "svg",
        { viewBox: "0 0 320 120", class: "sample-line", role: "img", ...timing },
        svg("title", {}, document.createTextNode("A line drawing itself")),
        svg("path", {
          d: "M10 90 C 70 10, 120 110, 170 60 S 260 0, 310 50",
          fill: "none",
          stroke: "currentColor",
          "stroke-width": full ? "3" : "6",
          "stroke-linecap": "round",
        }),
      );
      return h("div", { class: "sample-line-wrap" }, drawing);
    }
    case "list":
      return h(
        "ul",
        { class: "sample-list", ...timing },
        ...(full ? ["Design", "Build", "Test", "Ship"] : ["", "", ""]).map((text) =>
          h("li", {}, text),
        ),
      );
    case "grid":
      return h(
        "div",
        { class: "sample-grid", ...timing },
        ...Array.from({ length: full ? 20 : 9 }, () => h("span", {})),
      );
    case "scroll":
      return h(
        "div",
        { class: "sample-scroll" },
        h("span", { class: "sample-scroll-mark", "aria-hidden": "true" }, "↕"),
        h(
          "p",
          {},
          full
            ? "This effect follows the page scroll, so it cannot play in a box."
            : "follows scroll",
        ),
        ...(full
          ? [h("a", { class: "button button-small", href: "/demo/" }, "See it on the demo page")]
          : []),
      );
    default:
      return h(
        "span",
        { class: full ? "sample-card" : "sample-block", ...timing },
        ...(!full
          ? [
              h("span", { class: "sample-dot" }),
              h("span", { class: "sample-bar" }),
              h("span", { class: "sample-bar sample-bar-short" }),
            ]
          : []),
        ...(full
          ? [
              h(
                "span",
                { class: "sample-card-head" },
                h("span", { class: "sample-avatar" }),
                h("span", {}, h("strong", {}, "My project"), h("small", {}, "scrollfx demo card")),
              ),
              h("span", { class: "sample-bar" }),
              h("span", { class: "sample-bar sample-bar-short" }),
            ]
          : []),
      );
  }
}
