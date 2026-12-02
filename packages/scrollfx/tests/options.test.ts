import { describe, expect, it } from "vitest";
import { EASINGS } from "../src/easing";
import {
  DEFAULT_OPTIONS,
  type ResolvedOptions,
  readElementOptions,
  resolveGlobalOptions,
} from "../src/options";

function element(attributes: Record<string, string>): HTMLElement {
  const div = document.createElement("div");
  for (const [name, value] of Object.entries(attributes)) div.setAttribute(name, value);
  return div;
}

describe("resolveGlobalOptions", () => {
  it("returns the defaults when called without options", () => {
    expect(resolveGlobalOptions()).toEqual(DEFAULT_OPTIONS);
  });

  it("applies valid options", () => {
    expect(
      resolveGlobalOptions({
        duration: "slow",
        delay: 200,
        easing: "ease-in",
        once: true,
        mirror: true,
        offset: 50,
        stagger: 80,
      }),
    ).toEqual({
      duration: 1500,
      delay: 200,
      easing: "ease-in",
      once: true,
      mirror: true,
      offset: 50,
      stagger: 80,
    });
  });

  it("reads and clamps the stagger gap", () => {
    expect(resolveGlobalOptions({ stagger: 120 }).stagger).toBe(120);
    expect(resolveGlobalOptions({ stagger: 5000 }).stagger).toBe(1000);
    expect(resolveGlobalOptions().stagger).toBeNull();
  });

  it("clamps delay to 0–3000 ms", () => {
    expect(resolveGlobalOptions({ delay: -50 }).delay).toBe(0);
    expect(resolveGlobalOptions({ delay: 9000 }).delay).toBe(3000);
  });

  it("ignores invalid values", () => {
    const options = resolveGlobalOptions({
      delay: Number.NaN,
      easing: "wobbly",
      offset: Number.POSITIVE_INFINITY,
    });
    expect(options.delay).toBe(DEFAULT_OPTIONS.delay);
    expect(options.easing).toBe(DEFAULT_OPTIONS.easing);
    expect(options.offset).toBe(DEFAULT_OPTIONS.offset);
  });
});

describe("readElementOptions", () => {
  const defaults: ResolvedOptions = { ...DEFAULT_OPTIONS, duration: 600, once: false };

  it("uses the defaults when no attributes are set", () => {
    expect(readElementOptions(element({ "data-scrollfx": "fade" }), defaults)).toEqual(defaults);
  });

  it("reads scrollfx attributes", () => {
    const options = readElementOptions(
      element({
        "data-scrollfx-duration": "1200",
        "data-scrollfx-delay": "300",
        "data-scrollfx-easing": "bounce",
        "data-scrollfx-once": "",
        "data-scrollfx-offset": "0",
        "data-scrollfx-stagger": "60",
      }),
      defaults,
    );
    expect(options).toEqual({
      duration: 1200,
      delay: 300,
      easing: EASINGS.bounce,
      once: true,
      mirror: false,
      offset: 0,
      stagger: 60,
    });
  });

  it("reads AOS attributes", () => {
    const options = readElementOptions(
      element({
        "data-aos-duration": "400",
        "data-aos-delay": "100",
        "data-aos-easing": "ease-out-back",
        "data-aos-once": "true",
        "data-aos-mirror": "true",
        "data-aos-offset": "200",
      }),
      defaults,
    );
    expect(options).toEqual({
      duration: 400,
      delay: 100,
      easing: EASINGS["ease-out-back"],
      once: true,
      mirror: true,
      offset: 200,
      stagger: null,
    });
  });

  it("prefers scrollfx attributes over AOS attributes", () => {
    const options = readElementOptions(
      element({ "data-scrollfx-duration": "500", "data-aos-duration": "2000" }),
      defaults,
    );
    expect(options.duration).toBe(500);
  });

  it("uses a named speed when no duration is given", () => {
    expect(
      readElementOptions(element({ "data-scrollfx-speed": "very-slow" }), defaults).duration,
    ).toBe(2500);
  });

  it("lets an explicit duration win over a named speed", () => {
    const options = readElementOptions(
      element({ "data-scrollfx-speed": "very-slow", "data-scrollfx-duration": "300" }),
      defaults,
    );
    expect(options.duration).toBe(300);
  });

  it("reads once=false to override a true default", () => {
    const options = readElementOptions(element({ "data-scrollfx-once": "false" }), {
      ...defaults,
      once: true,
    });
    expect(options.once).toBe(false);
  });

  it("falls back to the defaults for unreadable attributes", () => {
    const options = readElementOptions(
      element({
        "data-scrollfx-duration": "soon",
        "data-scrollfx-delay": "",
        "data-scrollfx-once": "maybe",
        "data-scrollfx-offset": "far",
      }),
      defaults,
    );
    expect(options).toEqual(defaults);
  });
});
