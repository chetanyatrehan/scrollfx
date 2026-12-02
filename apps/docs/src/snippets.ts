import { type AnimationName, SPEED_PRESETS } from "@chetanyatrehan/scrollfx";
import { sampleKind } from "./catalog";

export type SnippetTab = "html" | "npm" | "react";

/** `data-scrollfx-speed="fast"` when the duration matches a preset, else the exact duration. */
function speedAttribute(ms: number): string {
  const preset = Object.entries(SPEED_PRESETS).find(([, value]) => value === ms)?.[0];
  return preset ? ` data-scrollfx-speed="${preset}"` : ` data-scrollfx-duration="${ms}"`;
}

function speedProp(ms: number): string {
  const preset = Object.entries(SPEED_PRESETS).find(([, value]) => value === ms)?.[0];
  return preset ? ` duration="${preset}"` : ` duration={${ms}}`;
}

function htmlMarkup(name: AnimationName, ms: number): string {
  const timing = speedAttribute(ms);
  switch (sampleKind(name)) {
    case "text":
      return `<h2 data-scrollfx="${name}"${timing}>Hello, I build things.</h2>`;
    case "counter":
      return `<p data-scrollfx="counter"${timing}>Over 1,250 users</p>`;
    case "line":
      return `<svg data-scrollfx="line-draw"${timing} viewBox="0 0 320 160">\n  <path d="M10 80 C 60 10, 110 150, 160 80" fill="none" stroke="currentColor" />\n</svg>`;
    case "list":
    case "grid":
      return `<ul data-scrollfx="${name}"${timing}>\n  <li>One</li>\n  <li>Two</li>\n  <li>Three</li>\n</ul>`;
    case "scroll":
      if (name === "progress-bar") return `<div data-scrollfx="progress-bar"></div>`;
      if (name === "horizontal-scroll")
        return `<section data-scrollfx="horizontal-scroll">\n  <div>\n    <article>One</article>\n    <article>Two</article>\n  </div>\n</section>`;
      if (name === "sticky-reveal")
        return `<section data-scrollfx="sticky-reveal">\n  <h2>Heading that sticks</h2>\n  <p>Rises in</p>\n  <p>Rises in</p>\n</section>`;
      return `<div data-scrollfx="${name}">...</div>`;
    default:
      return `<div data-scrollfx="${name}"${timing}>...</div>`;
  }
}

function reactMarkup(name: AnimationName, ms: number): string {
  const timing = sampleKind(name) === "scroll" ? "" : speedProp(ms);
  const body =
    sampleKind(name) === "counter"
      ? "Over 1,250 users"
      : sampleKind(name) === "text"
        ? "Hello, I build things."
        : "...";
  return `import { Reveal } from "@chetanyatrehan/scrollfx/react";\nimport "@chetanyatrehan/scrollfx/style.css";\n\n<Reveal effect="${name}"${timing}>${body}</Reveal>`;
}

export function snippet(tab: SnippetTab, name: AnimationName, ms: number): string {
  if (tab === "react") return reactMarkup(name, ms);
  if (tab === "npm") {
    return `import { init } from "@chetanyatrehan/scrollfx";\nimport "@chetanyatrehan/scrollfx/style.css";\n\ninit();\n\n// In your markup:\n${htmlMarkup(name, ms)}`;
  }
  return htmlMarkup(name, ms);
}
