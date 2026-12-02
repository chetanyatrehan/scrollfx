import "@chetanyatrehan/scrollfx/style.css";
import "./styles.css";
import { init } from "@chetanyatrehan/scrollfx";
import packageJson from "../../../packages/scrollfx/package.json";
import { highlightStaticBlocks, setUpCopyButtons } from "./code";
import { setUpPlayground } from "./playground";

for (const element of document.querySelectorAll("[data-version]")) {
  element.textContent = `v${packageJson.version}`;
}

highlightStaticBlocks();
setUpCopyButtons();
setUpPlayground();

// Replay: an element animates again each time it is scrolled back into view from below.
init({ once: false });
