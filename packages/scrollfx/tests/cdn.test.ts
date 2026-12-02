import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

class NoopIntersectionObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}

beforeEach(() => {
  vi.resetModules();
  vi.stubGlobal("IntersectionObserver", NoopIntersectionObserver);
  delete window.AOS;
});

afterEach(async () => {
  const { destroy } = await import("../src/engine");
  destroy();
  vi.unstubAllGlobals();
});

describe("CDN build", () => {
  it("starts automatically once the document is ready", async () => {
    await import("../src/cdn");
    expect(document.documentElement.classList.contains("sfx-ready")).toBe(true);
  });

  it("answers AOS.init() so existing AOS setup code keeps working", async () => {
    await import("../src/cdn");
    const aos = window.AOS as { init: unknown; refresh: unknown; refreshHard: unknown };
    expect(typeof aos.init).toBe("function");
    expect(typeof aos.refresh).toBe("function");
    expect(typeof aos.refreshHard).toBe("function");
  });

  it("leaves an existing window.AOS alone", async () => {
    const existing = { init() {} };
    window.AOS = existing;
    await import("../src/cdn");
    expect(window.AOS).toBe(existing);
  });
});
