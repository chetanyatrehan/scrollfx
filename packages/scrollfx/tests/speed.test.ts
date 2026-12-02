import { describe, expect, it } from "vitest";
import { MAX_DURATION, MIN_DURATION, resolveDuration, SPEED_PRESETS } from "../src/speed";

const FALLBACK = 900;

describe("resolveDuration", () => {
  it.each(Object.entries(SPEED_PRESETS))("maps the %s preset to %i ms", (name, ms) => {
    expect(resolveDuration(name, FALLBACK)).toBe(ms);
  });

  it("accepts numbers and numeric strings", () => {
    expect(resolveDuration(450, FALLBACK)).toBe(450);
    expect(resolveDuration("450", FALLBACK)).toBe(450);
    expect(resolveDuration(" 450 ", FALLBACK)).toBe(450);
  });

  it("clamps values to the supported range", () => {
    expect(resolveDuration(10, FALLBACK)).toBe(MIN_DURATION);
    expect(resolveDuration("-200", FALLBACK)).toBe(MIN_DURATION);
    expect(resolveDuration(99_999, FALLBACK)).toBe(MAX_DURATION);
  });

  it.each([null, undefined, "", "   ", "quick", "toString", Number.NaN, Number.POSITIVE_INFINITY])(
    "falls back for unreadable input %j",
    (input) => {
      expect(resolveDuration(input, FALLBACK)).toBe(FALLBACK);
    },
  );
});
