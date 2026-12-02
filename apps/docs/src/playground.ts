import { type AnimationName, SPEED_PRESETS } from "@chetanyatrehan/scrollfx";
import { ALL_ANIMATIONS, CATEGORIES, type SampleKind, sampleKind } from "./catalog";
import { highlight } from "./code";
import { byId, h, svg } from "./dom";
import { type SnippetTab, snippet } from "./snippets";

const DEFAULT_MS = SPEED_PRESETS.normal;

/** The sample element the stage shows for each kind of animation. */
function sample(kind: SampleKind, name: AnimationName, ms: number): HTMLElement {
  const timing = { "data-scrollfx": name, "data-scrollfx-duration": String(ms) };

  switch (kind) {
    case "text":
      return h("p", { class: "sample-text", ...timing }, "Hello, I build things.");
    case "counter":
      return h(
        "div",
        { class: "sample-counter" },
        h("p", { class: "sample-number", ...timing }, "1,250"),
        h("p", { class: "sample-caption" }, "weekly downloads"),
      );
    case "line": {
      const drawing = svg(
        "svg",
        { viewBox: "0 0 320 160", class: "sample-line", ...timing, role: "img" },
        svg("title", {}, document.createTextNode("A wavy line")),
        svg("path", {
          d: "M10 80 C 60 10, 110 150, 160 80 S 260 10, 310 80",
          fill: "none",
          stroke: "currentColor",
          "stroke-width": "4",
          "stroke-linecap": "round",
        }),
      );
      return h("div", {}, drawing);
    }
    case "list":
      return h(
        "ul",
        { class: "sample-list", ...timing },
        ...["Design", "Build", "Test", "Ship"].map((step) => h("li", {}, step)),
      );
    case "grid":
      return h(
        "div",
        { class: "sample-grid", ...timing },
        ...Array.from({ length: 20 }, () => h("span", {})),
      );
    case "scroll":
      return h(
        "div",
        { class: "sample-scroll" },
        h("p", { class: "sample-scroll-title" }, `${name} follows the page scroll`),
        h(
          "p",
          {},
          name === "progress-bar"
            ? "Look at the top of this page: that blue line is progress-bar."
            : "It cannot run inside this box, so it has its own live demo further down.",
        ),
        h("a", { class: "button button-small", href: "#scroll-linked" }, "See it live"),
      );
    default:
      return h(
        "div",
        { class: "sample-card", ...timing },
        h(
          "div",
          { class: "sample-card-head" },
          h("span", { class: "sample-avatar" }),
          h(
            "div",
            {},
            h("p", { class: "sample-card-title" }, "My project"),
            h("p", { class: "sample-card-subtitle" }, "scrollfx demo card"),
          ),
        ),
        h("span", { class: "sample-bar" }),
        h("span", { class: "sample-bar sample-bar-short" }),
      );
  }
}

/** How long "Play all" waits on each animation before moving on. */
function dwellTime(kind: SampleKind, ms: number): number {
  const extra = kind === "text" || kind === "list" || kind === "grid" ? 2.2 : 1.3;
  return Math.max(900, ms * extra + 400);
}

export function setUpPlayground(): void {
  const stage = byId("stage");
  const nameLabel = byId("animation-name");
  const counter = byId("animation-count");
  const slider = byId<HTMLInputElement>("speed");
  const speedLabel = byId("speed-value");
  const presets = byId("speed-presets");
  const code = byId("snippet");
  const tabs = byId("snippet-tabs");
  const picker = byId("picker");
  const playAll = byId<HTMLButtonElement>("play-all");

  let index = 0;
  let ms: number = DEFAULT_MS;
  let tab: SnippetTab = "html";
  let autoplay: ReturnType<typeof setTimeout> | undefined;
  const chips = new Map<AnimationName, HTMLButtonElement>();
  const presetButtons = new Map<number, HTMLButtonElement>();

  const current = () => ALL_ANIMATIONS[index] ?? "fade";

  function renderCode(): void {
    code.replaceChildren(highlight(snippet(tab, current(), ms)));
  }

  function play(): void {
    // A fresh element each time: the engine picks it up like any new element on a page.
    stage.replaceChildren(sample(sampleKind(current()), current(), ms));
  }

  function select(next: number): void {
    index = (next + ALL_ANIMATIONS.length) % ALL_ANIMATIONS.length;
    const name = current();
    nameLabel.textContent = name;
    counter.textContent = `${index + 1} / ${ALL_ANIMATIONS.length}`;
    for (const [chipName, chip] of chips)
      chip.setAttribute("aria-pressed", String(chipName === name));
    renderCode();
    play();
  }

  function setSpeed(value: number, replay: boolean): void {
    ms = value;
    slider.value = String(value);
    speedLabel.textContent = `${value} ms`;
    for (const [presetMs, button] of presetButtons) {
      button.setAttribute("aria-pressed", String(presetMs === value));
    }
    renderCode();
    if (replay) play();
  }

  function stopAutoplay(): void {
    clearTimeout(autoplay);
    autoplay = undefined;
    playAll.textContent = "Play all";
    playAll.setAttribute("aria-pressed", "false");
  }

  function autoplayNext(): void {
    autoplay = setTimeout(
      () => {
        // Scroll-linked effects cannot play in the stage, so autoplay skips them.
        let next = index + 1;
        while (
          next < ALL_ANIMATIONS.length &&
          sampleKind(ALL_ANIMATIONS[next] ?? "fade") === "scroll"
        ) {
          next += 1;
        }
        if (next >= ALL_ANIMATIONS.length) {
          stopAutoplay();
          return;
        }
        select(next);
        autoplayNext();
      },
      dwellTime(sampleKind(current()), ms),
    );
  }

  // Animation picker, grouped like the README.
  for (const category of CATEGORIES) {
    const group = h(
      "div",
      { class: "picker-group" },
      h(
        "p",
        { class: "picker-title" },
        category.title,
        h("span", { class: "picker-note" }, ` · ${category.note} · ${category.names.length}`),
      ),
    );
    const list = h("div", { class: "picker-chips" });
    for (const name of category.names) {
      const chip = h("button", { type: "button", class: "chip", "aria-pressed": "false" }, name);
      chip.addEventListener("click", () => {
        stopAutoplay();
        select(ALL_ANIMATIONS.indexOf(name));
        // On narrow screens the picker sits below the stage; bring the stage into view.
        const box = stage.getBoundingClientRect();
        if (box.bottom < 0 || box.top > window.innerHeight) {
          stage.scrollIntoView({ block: "center" });
        }
      });
      chips.set(name, chip);
      list.append(chip);
    }
    group.append(list);
    picker.append(group);
  }

  for (const [label, value] of Object.entries(SPEED_PRESETS)) {
    const button = h("button", { type: "button", class: "chip", "aria-pressed": "false" }, label);
    button.addEventListener("click", () => setSpeed(value, true));
    presetButtons.set(value, button);
    presets.append(button);
  }

  slider.addEventListener("input", () => setSpeed(Number(slider.value), false));
  slider.addEventListener("change", play);

  for (const button of tabs.querySelectorAll<HTMLButtonElement>("button[data-tab]")) {
    button.addEventListener("click", () => {
      tab = button.dataset.tab as SnippetTab;
      for (const other of tabs.querySelectorAll("button[data-tab]")) {
        other.setAttribute("aria-selected", String(other === button));
      }
      renderCode();
    });
  }

  byId("previous").addEventListener("click", () => {
    stopAutoplay();
    select(index - 1);
  });
  byId("next").addEventListener("click", () => {
    stopAutoplay();
    select(index + 1);
  });
  byId("replay").addEventListener("click", () => {
    stopAutoplay();
    play();
  });
  playAll.addEventListener("click", () => {
    if (autoplay !== undefined) {
      stopAutoplay();
      return;
    }
    playAll.textContent = "Stop";
    playAll.setAttribute("aria-pressed", "true");
    select(index);
    autoplayNext();
  });

  setSpeed(DEFAULT_MS, false);
  select(0);
}
