/// <reference types="vite/client" />
import { describe, expect, it } from "vitest";
import {
  AOS_ANIMATIONS,
  GROUP_ANIMATIONS,
  MODERN_ANIMATIONS,
  SCROLL_ANIMATIONS,
} from "../src/animations";
import css from "../src/style.css?raw";

const exactSelectors = new Set(css.match(/\[data-scrollfx="[^"]+"\]/g));
const prefixSelectors = [...css.matchAll(/\[data-scrollfx\^="([^"]+)"\]/g)].map(
  (match) => match[1],
);

describe("style.css", () => {
  // "fade" is the base reveal (opacity only), so it needs no rule of its own.
  it.each(
    [...AOS_ANIMATIONS, ...MODERN_ANIMATIONS, ...GROUP_ANIMATIONS, ...SCROLL_ANIMATIONS].filter(
      (name) => name !== "fade",
    ),
  )("has a rule for %s", (name) => {
    const hasExactRule = exactSelectors.has(`[data-scrollfx="${name}"]`);
    const hasPrefixRule = prefixSelectors.some((prefix) => prefix && name.startsWith(prefix));
    expect(hasExactRule || hasPrefixRule).toBe(true);
  });

  it("hides elements only after init() marks the page ready", () => {
    // Top-level rules (not inside @keyframes or @media) that make something invisible.
    const hidingRules = [...css.matchAll(/^([^@\s/*}][^{}]*)\{([^}]*)\}/gm)].filter(([, , body]) =>
      /opacity: 0;/.test(body ?? ""),
    );
    expect(hidingRules.length).toBeGreaterThan(0);
    for (const [, selector] of hidingRules) {
      expect(selector?.trim().startsWith("[data-sfx-ready]")).toBe(true);
    }
  });

  it("removes motion when the user prefers reduced motion", () => {
    expect(css).toMatch(/@media \(prefers-reduced-motion: reduce\)[^}]*animation: sfx-fade/);
    expect(css).toMatch(/@keyframes sfx-fade \{\s*from \{\s*opacity: 0;\s*\}\s*\}/);
  });

  it("keeps the animated text copy out of text selection, so copying gives the text once", () => {
    expect(css).toMatch(/\.sfx-visual \{\s*user-select: none;/);
  });

  it("never hides scroll-linked elements", () => {
    const exclusions = css.match(/\[data-scrollfx\]:not\(\s*:where\(([^)]*)\)/)?.[1] ?? "";
    for (const name of SCROLL_ANIMATIONS) {
      expect(exclusions).toContain(`[data-scrollfx="${name}"]`);
    }
  });

  it("never hides elements with a transform, which would skew IntersectionObserver", () => {
    const hiddenRule = css.match(/\[data-scrollfx\]:not\([\s\S]*?\)\s*\)\s*\{([^}]*)\}/)?.[1] ?? "";
    expect(hiddenRule).toContain("opacity: 0");
    expect(hiddenRule).not.toContain("transform");
  });
});
