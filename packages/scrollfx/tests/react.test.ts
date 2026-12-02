import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { destroy } from "../src/engine";
import { Reveal } from "../src/react";

class NoopIntersectionObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}

// Tells React this is a test environment, so act() flushes updates synchronously.
(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let container: HTMLDivElement;
let root: Root;

function render(element: ReturnType<typeof createElement>): void {
  act(() => root.render(element));
}

beforeEach(() => {
  vi.stubGlobal("IntersectionObserver", NoopIntersectionObserver);
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
});

afterEach(() => {
  act(() => root.unmount());
  destroy();
  document.body.innerHTML = "";
  vi.unstubAllGlobals();
});

describe("<Reveal>", () => {
  it("renders data attributes from props", () => {
    render(
      createElement(
        Reveal,
        { effect: "fade-up", delay: 200, duration: "fast", once: true, className: "card" },
        "Hello",
      ),
    );
    const element = container.firstElementChild as HTMLElement;
    expect(element.tagName).toBe("DIV");
    expect(element.getAttribute("data-scrollfx")).toBe("fade-up");
    expect(element.getAttribute("data-scrollfx-delay")).toBe("200");
    expect(element.getAttribute("data-scrollfx-speed")).toBe("fast");
    expect(element.hasAttribute("data-scrollfx-duration")).toBe(false);
    expect(element.getAttribute("data-scrollfx-once")).toBe("true");
    expect(element.className).toBe("card");
  });

  it("renders the element given in `as`", () => {
    render(createElement(Reveal, { effect: "fade", as: "section" }, "Hi"));
    expect(container.firstElementChild?.tagName).toBe("SECTION");
  });

  it("starts the engine on mount", () => {
    render(createElement(Reveal, { effect: "fade" }, "Hi"));
    expect(document.documentElement.hasAttribute("data-sfx-ready")).toBe(true);
  });

  it("keeps the shown state when React re-renders with a new className", () => {
    render(createElement(Reveal, { effect: "fade", className: "a" }, "Hi"));
    const element = container.firstElementChild as HTMLElement;
    element.setAttribute("data-sfx-in", ""); // as if the engine had revealed it
    render(createElement(Reveal, { effect: "fade", className: "b" }, "Hi"));
    expect(element.className).toBe("b");
    expect(element.hasAttribute("data-sfx-in")).toBe(true);
  });

  it("replaces a text effect's element when its text changes, instead of patching split text", () => {
    render(createElement(Reveal, { effect: "text-letters" }, "One"));
    const first = container.firstElementChild;
    first?.replaceChildren(document.createElement("span")); // as if the effect had split it
    render(createElement(Reveal, { effect: "text-letters" }, "Two"));
    expect(container.firstElementChild).not.toBe(first);
    expect(container.textContent).toBe("Two");
  });
});
