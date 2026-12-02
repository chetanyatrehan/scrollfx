import "../styles/animations.css";
import { type AnimationName, SPEED_PRESETS } from "@chetanyatrehan/scrollfx";
import { ALL_ANIMATIONS, CATEGORIES, type Category } from "../catalog";
import { highlight } from "../code";
import { byId, h } from "../dom";
import { sample } from "../samples";
import { startSite } from "../site";
import { type SnippetTab, snippet } from "../snippets";

const DEFAULT_MS = SPEED_PRESETS.normal;
/** Shareable link to one animation: /animations/?a=fade-up */
const QUERY_KEY = "a";

const gallery = byId("gallery");
const search = byId<HTMLInputElement>("search");
const filters = byId("filters");
const resultCount = byId("result-count");
const empty = byId("empty");

const dialog = byId<HTMLDialogElement>("inspector");
const stage = byId("inspector-stage");
const nameLabel = byId("inspector-name");
const groupLabel = byId("inspector-group");
const slider = byId<HTMLInputElement>("speed");
const speedLabel = byId("speed-value");
const presets = byId("presets");
const code = byId("snippet");

const groupOf = new Map<AnimationName, Category>(
  CATEGORIES.flatMap((category) => category.names.map((name) => [name, category] as const)),
);
const tiles = new Map<AnimationName, HTMLElement>();
const tileButtons = new Map<AnimationName, HTMLButtonElement>();
const presetButtons = new Map<number, HTMLButtonElement>();

let current: AnimationName = "fade";
let ms: number = DEFAULT_MS;
let tab: SnippetTab = "html";
let activeGroup = "All";

/* Gallery */

function buildGallery(): void {
  for (const name of ALL_ANIMATIONS) {
    // The button's hit area is stretched over the whole tile in CSS; a button
    // itself may not contain the block elements a sample is built from.
    const button = h(
      "button",
      { type: "button", class: "gallery-name", "aria-label": `Preview ${name}` },
      name,
    );
    button.addEventListener("click", () => open(name));
    const stageBox = h(
      "div",
      { class: "gallery-stage", "aria-hidden": "true" },
      sample(name, DEFAULT_MS, "mini"),
    );
    const tile = h("div", { class: "gallery-tile" }, stageBox, button);
    // Hovering replays the animation with a fresh element, like the dialog's Replay button.
    tile.addEventListener("pointerenter", (event) => {
      if (event.pointerType === "mouse") stageBox.replaceChildren(sample(name, ms, "mini"));
    });
    tiles.set(name, tile);
    tileButtons.set(name, button);
    gallery.append(tile);
  }
}

function buildFilters(): void {
  for (const title of ["All", ...CATEGORIES.map((category) => category.title)]) {
    const button = h("button", { type: "button", "aria-pressed": String(title === "All") }, title);
    button.addEventListener("click", () => {
      activeGroup = title;
      for (const other of filters.querySelectorAll("button")) {
        other.setAttribute("aria-pressed", String(other === button));
      }
      applyFilters();
    });
    filters.append(button);
  }
}

function applyFilters(): void {
  const query = search.value.trim().toLowerCase();
  let shown = 0;
  for (const [name, tile] of tiles) {
    const inGroup = activeGroup === "All" || groupOf.get(name)?.title === activeGroup;
    const visible = inGroup && name.includes(query);
    tile.hidden = !visible;
    if (visible) shown += 1;
  }
  resultCount.textContent = `${shown} of ${ALL_ANIMATIONS.length}`;
  empty.hidden = shown > 0;
}

/* Inspector */

function visibleNames(): AnimationName[] {
  return ALL_ANIMATIONS.filter((name) => !tiles.get(name)?.hidden);
}

function renderCode(): void {
  code.replaceChildren(highlight(snippet(tab, current, ms)));
}

function play(): void {
  // A fresh element each time: the engine animates it like any new element on a page.
  stage.replaceChildren(sample(current, ms, "full"));
}

function show(name: AnimationName): void {
  current = name;
  const group = groupOf.get(name);
  nameLabel.textContent = name;
  groupLabel.textContent = group ? `${group.title} · ${group.note}` : "";
  renderCode();
  play();
  const url = new URL(location.href);
  url.searchParams.set(QUERY_KEY, name);
  history.replaceState(null, "", url);
}

function open(name: AnimationName): void {
  show(name);
  if (!dialog.open) dialog.showModal();
}

function step(direction: 1 | -1): void {
  const names = visibleNames();
  const index = names.indexOf(current);
  const next = names[(index + direction + names.length) % names.length];
  if (next) show(next);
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

function buildInspector(): void {
  for (const [label, value] of Object.entries(SPEED_PRESETS)) {
    const button = h("button", { type: "button", "aria-pressed": "false" }, label);
    button.addEventListener("click", () => setSpeed(value, true));
    presetButtons.set(value, button);
    presets.append(button);
  }

  slider.addEventListener("input", () => setSpeed(Number(slider.value), false));
  slider.addEventListener("change", play);

  const tabButtons = byId("snippet-tabs").querySelectorAll<HTMLButtonElement>("button");
  for (const button of tabButtons) {
    button.addEventListener("click", () => {
      tab = button.dataset.snippet as SnippetTab;
      for (const other of tabButtons) other.setAttribute("aria-selected", String(other === button));
      renderCode();
    });
  }

  byId("replay").addEventListener("click", play);
  byId("previous").addEventListener("click", () => step(-1));
  byId("next").addEventListener("click", () => step(1));
  byId("inspector-close").addEventListener("click", () => dialog.close());

  // Clicking the dimmed backdrop (the dialog element itself, outside its content) closes it.
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener("keydown", (event) => {
    if (event.target instanceof HTMLInputElement) return;
    if (event.key === "ArrowRight") step(1);
    if (event.key === "ArrowLeft") step(-1);
  });
  dialog.addEventListener("close", () => {
    stage.replaceChildren();
    const url = new URL(location.href);
    url.searchParams.delete(QUERY_KEY);
    history.replaceState(null, "", url);
    tileButtons.get(current)?.focus();
  });
}

/* Keyboard: "/" focuses search, like many docs sites. */
document.addEventListener("keydown", (event) => {
  if (event.key === "/" && document.activeElement !== search && !dialog.open) {
    event.preventDefault();
    search.focus();
  }
});

search.addEventListener("input", applyFilters);

buildGallery();
buildFilters();
buildInspector();
setSpeed(DEFAULT_MS, false);
applyFilters();
startSite();

const linked = new URL(location.href).searchParams.get(QUERY_KEY);
if (linked && (ALL_ANIMATIONS as string[]).includes(linked)) open(linked as AnimationName);
