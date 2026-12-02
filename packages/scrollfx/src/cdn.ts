/**
 * Entry point for the CDN build (`<script src="https://unpkg.com/@chetanyatrehan/scrollfx">`).
 * Starts automatically, and answers `AOS.init()` / `AOS.refresh()` calls so a
 * page can switch from AOS by replacing only the script and stylesheet tags.
 */
import { init, refresh } from "./engine";

export * from "./index";

declare global {
  interface Window {
    AOS?: unknown;
  }
}

if (typeof window !== "undefined") {
  window.AOS ??= { init, refresh, refreshHard: refresh };

  // Start with defaults unless the page already called init() (or AOS.init()) itself.
  const start = () => {
    if (!document.documentElement.classList.contains("sfx-ready")) init();
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start, { once: true });
  } else {
    start();
  }
}
