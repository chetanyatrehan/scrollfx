import "@chetanyatrehan/scrollfx/style.css";
import "./styles.css";
import { init } from "@chetanyatrehan/scrollfx";
import packageJson from "../../../packages/scrollfx/package.json";
import { highlightStaticBlocks, setUpCopyButtons } from "./code";
import { setUpPlayground } from "./playground";
import { setUpTheme } from "./theme";

setUpTheme();

for (const element of document.querySelectorAll("[data-version]")) {
  element.textContent = `v${packageJson.version}`;
}

highlightStaticBlocks();
setUpCopyButtons();
setUpPlayground();

// On a documentation page, animating once reads better than replaying on every scroll up.
init({ once: true });
