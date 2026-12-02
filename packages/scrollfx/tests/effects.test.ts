import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { counter, formatNumber, parseNumber } from "../src/effects/counter";
import { lineDraw } from "../src/effects/line-draw";
import { splitText, wrapText } from "../src/effects/text";
import { typewriter } from "../src/effects/typewriter";
import { DEFAULT_OPTIONS } from "../src/options";

function element(html: string): HTMLElement {
  const wrapper = document.createElement("div");
  wrapper.innerHTML = html;
  const child = wrapper.firstElementChild as HTMLElement;
  document.body.append(child);
  return child;
}

const visualText = (el: HTMLElement) => el.querySelector("[aria-hidden]")?.textContent;

afterEach(() => {
  document.body.innerHTML = "";
  vi.useRealTimers();
});

describe("wrapText", () => {
  it("keeps a screen-reader copy and hides the animated copy", () => {
    const heading = element("<h1>Hello world</h1>");
    const wrapped = wrapText(heading);
    expect(heading.querySelector(".sfx-sr")?.textContent).toBe("Hello world");
    expect(wrapped?.visual.getAttribute("aria-hidden")).toBe("true");
  });

  it("marks the animated copy so the stylesheet can exclude it from text selection", () => {
    const heading = element("<h1>Hello world</h1>");
    expect(wrapText(heading)?.visual.className).toBe("sfx-visual");
  });

  it("leaves elements with nested markup alone", () => {
    const paragraph = element("<p>Read <a href='#'>more</a></p>");
    expect(wrapText(paragraph)).toBeUndefined();
    expect(paragraph.innerHTML).toBe('Read <a href="#">more</a>');
  });

  it("restores the original text", () => {
    const heading = element("<h1>Hello</h1>");
    wrapText(heading)?.restore();
    expect(heading.outerHTML).toBe("<h1>Hello</h1>");
  });
});

describe("splitText", () => {
  it("splits letters with increasing indexes, grouped by word", () => {
    const heading = element("<h1>Hi you</h1>");
    splitText("letters").setup(heading);
    const pieces = [...heading.querySelectorAll<HTMLElement>(".sfx-piece")];
    expect(pieces.map((p) => p.textContent)).toEqual(["H", "i", "y", "o", "u"]);
    expect(pieces.map((p) => p.style.getPropertyValue("--sfx-i"))).toEqual([
      "0",
      "1",
      "2",
      "3",
      "4",
    ]);
    expect(heading.querySelectorAll(".sfx-word")).toHaveLength(2);
    expect(visualText(heading)).toBe("Hi you");
  });

  it("splits words", () => {
    const heading = element("<h1>Full stack developer</h1>");
    splitText("words").setup(heading);
    const words = [...heading.querySelectorAll(".sfx-piece")].map((p) => p.textContent);
    expect(words).toEqual(["Full", "stack", "developer"]);
  });

  it("undo restores the original text", () => {
    const heading = element("<h1>Hi you</h1>");
    splitText("letters").setup(heading)?.();
    expect(heading.outerHTML).toBe("<h1>Hi you</h1>");
  });
});

describe("typewriter", () => {
  beforeEach(() => vi.useFakeTimers());

  it("types one character per step after the delay, then marks itself done", () => {
    const line = element("<p>Hey</p>");
    typewriter.setup(line);
    typewriter.play?.(line, { ...DEFAULT_OPTIONS, duration: 1200, delay: 300 }, false);

    const typed = () => line.querySelector("[aria-hidden] span")?.textContent;
    expect(typed()).toBe("");
    vi.advanceTimersByTime(300);
    expect(typed()).toBe("H");
    vi.advanceTimersByTime(100); // 1200 ms / 12 per character
    expect(typed()).toBe("He");
    vi.advanceTimersByTime(100);
    expect(typed()).toBe("Hey");
    expect(line.hasAttribute("data-sfx-typed")).toBe(true);
  });

  it("shows the full text at once with reduced motion", () => {
    const line = element("<p>Hey</p>");
    typewriter.setup(line);
    typewriter.play?.(line, DEFAULT_OPTIONS, true);
    expect(line.querySelector("[aria-hidden] span")?.textContent).toBe("Hey");
  });

  it("rewind clears the text and stops typing", () => {
    const line = element("<p>Hey</p>");
    typewriter.setup(line);
    typewriter.play?.(line, DEFAULT_OPTIONS, false);
    vi.advanceTimersByTime(80);
    typewriter.rewind?.(line);
    vi.advanceTimersByTime(5000);
    expect(line.querySelector("[aria-hidden] span")?.textContent).toBe("");
  });
});

describe("counter", () => {
  it.each([
    ["1000", { prefix: "", target: 1000, suffix: "", decimals: 0, grouped: false }],
    [
      "Over 1,250 users",
      { prefix: "Over ", target: 1250, suffix: " users", decimals: 0, grouped: true },
    ],
    ["4.5 stars", { prefix: "", target: 4.5, suffix: " stars", decimals: 1, grouped: false }],
  ])("parses %j", (text, expected) => {
    expect(parseNumber(text)).toEqual(expected);
  });

  it("formats like the original", () => {
    const number = parseNumber("Over 1,250 users");
    if (!number) throw new Error("expected a number");
    expect(formatNumber(number, 625)).toBe("Over 625 users");
    expect(formatNumber(number, 1250)).toBe("Over 1,250 users");
  });

  it("starts at zero and keeps the real number for screen readers", () => {
    const stat = element("<span>1,000+</span>");
    counter.setup(stat);
    expect(visualText(stat)).toBe("0+");
    expect(stat.querySelector(".sfx-sr")?.textContent).toBe("1,000+");
  });

  it("shows the final number at once with reduced motion", () => {
    const stat = element("<span>1,000+</span>");
    counter.setup(stat);
    counter.play?.(stat, DEFAULT_OPTIONS, true);
    expect(visualText(stat)).toBe("1,000+");
  });

  it("declines text without a number", () => {
    const stat = element("<span>Many</span>");
    expect(counter.setup(stat)).toBeUndefined();
    expect(stat.outerHTML).toBe("<span>Many</span>");
  });
});

describe("lineDraw", () => {
  const svg = () =>
    element(
      "<svg><path d='M0 0L10 10'></path><circle r='4'></circle><line pathLength='5'></line></svg>",
    );

  it("normalises stroke length on shapes that do not set it", () => {
    const drawing = svg();
    lineDraw.setup(drawing);
    expect(drawing.querySelector("path")?.getAttribute("pathLength")).toBe("1");
    expect(drawing.querySelector("circle")?.getAttribute("pathLength")).toBe("1");
    expect(drawing.querySelector("line")?.getAttribute("pathLength")).toBe("5");
  });

  it("undo removes only what it added", () => {
    const drawing = svg();
    lineDraw.setup(drawing)?.();
    expect(drawing.querySelector("path")?.hasAttribute("pathLength")).toBe(false);
    expect(drawing.querySelector("line")?.getAttribute("pathLength")).toBe("5");
  });
});
