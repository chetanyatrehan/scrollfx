import "../styles/docs.css";
import { startSite } from "../site";

startSite();

/**
 * Highlights the "On this page" link for the section being read: the last
 * section whose heading has scrolled above the top quarter of the screen.
 */
const links = [...document.querySelectorAll<HTMLAnchorElement>(".toc a")];
const sections = links
  .map((link) => document.getElementById(link.hash.slice(1)))
  .filter((section) => section !== null);

let scheduled = false;
function markCurrent(): void {
  scheduled = false;
  const line = window.innerHeight / 4;
  const current = sections.filter((section) => section.getBoundingClientRect().top <= line).at(-1);
  for (const link of links) {
    const active = current !== undefined && link.hash === `#${current.id}`;
    if (active) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  }
}

window.addEventListener(
  "scroll",
  () => {
    // At most one update per frame, however many scroll events arrive.
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(markCurrent);
  },
  { passive: true },
);
markCurrent();
