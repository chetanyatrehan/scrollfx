import "@chetanyatrehan/scrollfx/style.css";
import "./styles/base.css";
import { init } from "@chetanyatrehan/scrollfx";
import packageJson from "../../../packages/scrollfx/package.json";
import { highlightStaticBlocks, setUpCopyButtons } from "./code";
import { setUpTabs } from "./tabs";

/** Shared setup for every page: version labels, code blocks, tabs, copy buttons, scrollfx. */
export function startSite(): void {
  for (const element of document.querySelectorAll("[data-version]")) {
    element.textContent = `v${packageJson.version}`;
  }
  highlightStaticBlocks();
  setUpTabs();
  setUpCopyButtons();

  // Replay: an element animates again each time it is scrolled back into view from below.
  init({ once: false });
}
