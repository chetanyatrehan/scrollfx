import { type AnimationName, SPEED_PRESETS } from "@chetanyatrehan/scrollfx";
import { ALL_ANIMATIONS, CATEGORIES, type Category, DESCRIPTIONS, sampleKind } from "../catalog";
import { copyFrom, highlight } from "../code";
import { byId, h } from "../dom";
import { sample } from "../samples";
import { startSite } from "../site";
import { type SnippetTab, snippet } from "../snippets";

const DEFAULT_MS = SPEED_PRESETS.normal;
/** Shareable link to one animation: /animations/?a=fade-up */
const QUERY_KEY = "a";

const groupsRoot = byId("groups");
const search = byId<HTMLInputElement>("search");
const filters = byId("filters");
const empty = byId("empty");
const toolbar = document.querySelector(".toolbar") as HTMLElement;

interface Lane {
  name: AnimationName;
  category: Category;
  row: HTMLLIElement;
  toggle: HTMLButtonElement;
}

const lanes = new Map<AnimationName, Lane>();
const sections = new Map<Category, HTMLElement>();

let ms: number = DEFAULT_MS;
let tab: SnippetTab = "html";
let activeGroup: Category | null = null;
let open: Lane | null = null;

/* The detail panel: one element, moved under whichever lane is open. */

const template = byId<HTMLTemplateElement>("detail-template");
const detail = template.content.firstElementChild?.cloneNode(true) as HTMLLIElement;
const part = <T extends HTMLElement>(key: string) =>
  detail.querySelector(`[data-detail="${key}"]`) as T;
const stage = part("stage");
const slider = part<HTMLInputElement>("slider");
const speedValue = part("speed-value");
const presets = part("presets");
const code = detail.querySelector("#snippet") as HTMLElement;
const presetButtons = new Map<number, HTMLButtonElement>();

function renderCode(): void {
  if (open) code.replaceChildren(highlight(snippet(tab, open.name, ms)));
}

function playDetail(): void {
  if (open) stage.replaceChildren(sample(open.name, ms, "full"));
}

function setSpeed(value: number, replay: boolean): void {
  ms = value;
  slider.value = String(value);
  speedValue.textContent = `${value} ms`;
  for (const [presetMs, button] of presetButtons) {
    button.setAttribute("aria-pressed", String(presetMs === value));
  }
  renderCode();
  if (replay) playDetail();
}

function setUrl(name: AnimationName | null): void {
  const url = new URL(location.href);
  if (name) url.searchParams.set(QUERY_KEY, name);
  else url.searchParams.delete(QUERY_KEY);
  history.replaceState(null, "", url);
}

function close(): void {
  if (!open) return;
  open.toggle.setAttribute("aria-expanded", "false");
  open.row.classList.remove("lane-open");
  detail.remove();
  stage.replaceChildren();
  open = null;
  setUrl(null);
}

function openLane(lane: Lane): void {
  if (open === lane) {
    close();
    return;
  }
  close();
  open = lane;
  lane.toggle.setAttribute("aria-expanded", "true");
  lane.row.classList.add("lane-open");
  lane.row.after(detail);
  renderCode();
  playDetail();
  setUrl(lane.name);
}

function step(direction: 1 | -1): void {
  if (!open) return;
  const visible = [...lanes.values()].filter((lane) => !lane.row.hidden);
  const next = visible[(visible.indexOf(open) + direction + visible.length) % visible.length];
  if (next) {
    openLane(next);
    next.row.scrollIntoView({ block: "nearest" });
  }
}

function buildDetail(): void {
  for (const [label, value] of Object.entries(SPEED_PRESETS)) {
    const button = h("button", { type: "button", class: "chip", "aria-pressed": "false" }, label);
    button.addEventListener("click", () => setSpeed(value, true));
    presetButtons.set(value, button);
    presets.append(button);
  }
  slider.addEventListener("input", () => setSpeed(Number(slider.value), false));
  slider.addEventListener("change", playDetail);

  const tabButtons = part("tabs").querySelectorAll<HTMLButtonElement>("button");
  for (const button of tabButtons) {
    button.addEventListener("click", () => {
      tab = button.dataset.snippet as SnippetTab;
      for (const other of tabButtons) other.setAttribute("aria-selected", String(other === button));
      renderCode();
    });
  }
  // The panel is not in the page when the shared copy buttons are wired, so it wires its own.
  const copy = part<HTMLButtonElement>("copy");
  copy.addEventListener("click", () => copyFrom(copy, code));
  part("replay").addEventListener("click", playDetail);
  part("previous").addEventListener("click", () => step(-1));
  part("next").addEventListener("click", () => step(1));
}

/* Lanes, grouped by category */

function buildLanes(): void {
  let index = 0;
  for (const category of CATEGORIES) {
    const list = h("ul", { class: "lanes" });
    for (const name of category.names) {
      index += 1;
      const stage = h(
        "div",
        { class: "lane-stage", "aria-hidden": "true" },
        sample(name, ms, "mini"),
      );
      const track = h("div", { class: "lane-track" }, stage);
      // Scroll-linked samples follow the scroll, so there is nothing to replay.
      if (sampleKind(name) !== "scroll") {
        const replay = h(
          "button",
          { type: "button", class: "lane-replay", "aria-label": `Replay ${name}`, title: "Replay" },
          "↻",
        );
        // A fresh element is picked up by the engine and plays from the start.
        replay.addEventListener("click", () => stage.replaceChildren(sample(name, ms, "mini")));
        track.append(replay);
      }
      const toggle = h(
        "button",
        {
          type: "button",
          class: "lane-toggle",
          "aria-expanded": "false",
          "aria-label": `Open ${name}`,
        },
        "Code & speed",
      );
      const row = h(
        "li",
        { class: "lane" },
        h("span", { class: "lane-index timecode" }, String(index).padStart(2, "0")),
        h("div", { class: "lane-title" }, h("h3", {}, name), h("p", {}, DESCRIPTIONS[name])),
        track,
        toggle,
      );
      const lane: Lane = { name, category, row, toggle };
      toggle.addEventListener("click", () => openLane(lane));
      lanes.set(name, lane);
      list.append(row);
    }

    const section = h(
      "section",
      { class: "group", "aria-label": category.title },
      h(
        "header",
        { class: "group-head" },
        h("span", { class: "kf" }),
        h("h2", {}, category.title),
        h("span", { class: "timecode" }, `${category.names.length} · ${category.note}`),
      ),
      list,
    );
    sections.set(category, section);
    groupsRoot.append(section);
  }
}

/* Search and filters */

function buildFilters(): void {
  const all: [string, Category | null][] = [
    ["All", null],
    ...CATEGORIES.map((category) => [category.title, category] as [string, Category]),
  ];
  for (const [title, category] of all) {
    const count = category ? category.names.length : ALL_ANIMATIONS.length;
    const button = h(
      "button",
      { type: "button", class: "chip", "aria-pressed": String(category === null) },
      title,
      h("span", { class: "chip-count" }, String(count)),
    );
    button.addEventListener("click", () => {
      activeGroup = category;
      for (const other of filters.querySelectorAll("button")) {
        other.setAttribute("aria-pressed", String(other === button));
      }
      applyFilters();
    });
    filters.append(button);
  }
}

function applyFilters(): void {
  const pinned = toolbar.getBoundingClientRect().top <= toolbarTop() + 1;
  const query = search.value.trim().toLowerCase();
  let shown = 0;
  for (const lane of lanes.values()) {
    const visible =
      (activeGroup === null || lane.category === activeGroup) &&
      (lane.name.includes(query) || DESCRIPTIONS[lane.name].toLowerCase().includes(query));
    lane.row.hidden = !visible;
    if (visible) shown += 1;
    if (!visible && open === lane) close();
  }
  for (const [category, section] of sections) {
    section.hidden = ![...lanes.values()].some(
      (lane) => lane.category === category && !lane.row.hidden,
    );
  }
  empty.hidden = shown > 0;
  if (pinned) showResultsTop();
}

/** Where the sticky toolbar pins, from its CSS `top`. */
function toolbarTop(): number {
  return Number.parseFloat(getComputedStyle(toolbar).top) || 0;
}

/** Keeps the toolbar pinned and puts the first result right under it. */
function showResultsTop(): void {
  const groupsTop = groupsRoot.getBoundingClientRect().top + scrollY;
  window.scrollTo({ top: groupsTop - toolbarTop() - toolbar.offsetHeight, behavior: "instant" });
}

/* Keyboard: "/" focuses search; Escape clears the search, or closes the open lane. */
document.addEventListener("keydown", (event) => {
  if (event.key === "/" && document.activeElement !== search) {
    event.preventDefault();
    search.focus();
  }
  if (event.key === "Escape" && document.activeElement === search && search.value) {
    search.value = "";
    applyFilters();
    return;
  }
  if (event.key === "Escape" && open) {
    const toggle = open.toggle;
    close();
    toggle.focus();
  }
});
search.addEventListener("input", applyFilters);

buildLanes();
buildFilters();
buildDetail();
setSpeed(DEFAULT_MS, false);
startSite();

const linked = new URL(location.href).searchParams.get(QUERY_KEY);
const linkedLane = linked ? lanes.get(linked as AnimationName) : undefined;
if (linkedLane) {
  openLane(linkedLane);
  linkedLane.row.scrollIntoView({ block: "center" });
}
