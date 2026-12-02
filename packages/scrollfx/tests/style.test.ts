/// <reference types="vite/client" />
import { describe, expect, it } from "vitest";
import { AOS_ANIMATIONS } from "../src/animations";
import css from "../src/style.css?raw";

const exactSelectors = new Set(css.match(/\[data-scrollfx="[^"]+"\]/g));
const prefixSelectors = [...css.matchAll(/\[data-scrollfx\^="([^"]+)"\]/g)].map(
  (match) => match[1],
);

describe("style.css", () => {
  it.each(AOS_ANIMATIONS)("has a rule for %s", (name) => {
    const hasExactRule = exactSelectors.has(`[data-scrollfx="${name}"]`);
    const hasPrefixRule = prefixSelectors.some((prefix) => prefix && name.startsWith(prefix));
    expect(hasExactRule || hasPrefixRule).toBe(true);
  });

  it("hides elements only after init() marks the page ready", () => {
    const topLevelSelectors = css.match(/^[^@\s/*][^{\n]*\{/gm) ?? [];
    expect(topLevelSelectors.length).toBeGreaterThan(0);
    for (const selector of topLevelSelectors) {
      expect(selector.startsWith(".sfx-ready")).toBe(true);
    }
  });

  it("removes motion when the user prefers reduced motion", () => {
    expect(css).toMatch(/@media \(prefers-reduced-motion: reduce\)[^}]*transform: none !important/);
  });
});
