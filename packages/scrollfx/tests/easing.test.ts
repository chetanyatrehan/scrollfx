import { afterEach, describe, expect, it, vi } from "vitest";
import { EASINGS, resolveEasing } from "../src/easing";

const FALLBACK = "fallback-easing";

describe("resolveEasing", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("maps every named easing to its CSS value", () => {
    for (const [name, css] of Object.entries(EASINGS)) {
      expect(resolveEasing(name, FALLBACK)).toBe(css);
    }
  });

  it("accepts all AOS easing names", () => {
    const aosNames = [
      "linear",
      "ease",
      "ease-in",
      "ease-out",
      "ease-in-out",
      "ease-in-back",
      "ease-out-back",
      "ease-in-out-back",
      "ease-in-sine",
      "ease-out-sine",
      "ease-in-out-sine",
      "ease-in-quad",
      "ease-out-quad",
      "ease-in-out-quad",
      "ease-in-cubic",
      "ease-out-cubic",
      "ease-in-out-cubic",
      "ease-in-quart",
      "ease-out-quart",
      "ease-in-out-quart",
    ];
    for (const name of aosNames) {
      expect(resolveEasing(name, FALLBACK)).not.toBe(FALLBACK);
    }
  });

  it("accepts a custom timing function the browser supports", () => {
    vi.stubGlobal("CSS", { supports: () => true });
    expect(resolveEasing("cubic-bezier(0.4, 0, 0.2, 1)", FALLBACK)).toBe(
      "cubic-bezier(0.4, 0, 0.2, 1)",
    );
  });

  it("rejects a custom timing function the browser does not support", () => {
    vi.stubGlobal("CSS", { supports: () => false });
    expect(resolveEasing("cubic-bezier(oops)", FALLBACK)).toBe(FALLBACK);
  });

  it.each([null, undefined, "", "wobbly", "toString", "red; display: none"])(
    "falls back for %j",
    (input) => {
      expect(resolveEasing(input, FALLBACK)).toBe(FALLBACK);
    },
  );
});
