/// <reference types="vite/client" />
import { describe, expect, it } from "vitest";
import { AOS_ANIMATIONS } from "../src/animations";
import css from "../src/style.css?raw";

const exactSelectors = new Set(css.match(/\[data-scrollfx="[^"]+"\]/g));
const prefixSelectors = [...css.matchAll(/\[data-scrollfx\^="([^"]+)"\]/g)].map(
  (match) => match[1],
);

describe("style.css", () => {
  // "fade" is the base reveal (opacity only), so it needs no rule of its own.
  it.each(AOS_ANIMATIONS.filter((name) => name !== "fade"))("has a rule for %s", (name) => {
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
    expect(css).toMatch(/@media \(prefers-reduced-motion: reduce\)[^}]*animation: sfx-fade/);
    expect(css).toMatch(/@keyframes sfx-fade \{\s*from \{\s*opacity: 0;\s*\}\s*\}/);
  });

  it("never hides elements with a transform, which would skew IntersectionObserver", () => {
    const hiddenRule = css.match(/\.sfx-ready \[data-scrollfx\] \{([^}]*)\}/)?.[1] ?? "";
    expect(hiddenRule).toContain("opacity: 0");
    expect(hiddenRule).not.toContain("transform");
  });
});
