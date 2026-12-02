import { init } from "@chetanyatrehan/scrollfx";
import packageJson from "../../../packages/scrollfx/package.json";
import { highlightStaticBlocks, setUpCopyButtons } from "./code";
import { setUpTabs } from "./tabs";

/**
 * Shared setup for every page: version labels, code blocks, tabs, copy buttons
 * and scrollfx itself. Stylesheets are <link> tags in each page's <head>, so
 * nothing here affects the first paint.
 */
export function startSite(): void {
  for (const element of document.querySelectorAll("[data-version]")) {
    element.textContent = `v${packageJson.version}`;
  }
  highlightStaticBlocks();
  setUpTabs();
  setUpCopyButtons();

  // Replay: an element animates again each time it is scrolled back into view from below.
  // mirror: animations also play again when scrolling back up.
  init({ once: false, mirror: true });
  // Tells the boot script in <head> that the page started, so it keeps elements hidden.
  document.documentElement.setAttribute("data-site-started", "");
}
