import { byId } from "./dom";

type Theme = "light" | "dark";
const STORAGE_KEY = "scrollfx-theme";

function storedTheme(): Theme | null {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    return value === "light" || value === "dark" ? value : null;
  } catch {
    // Storage can be blocked (private windows, strict settings); fall back to the system theme.
    return null;
  }
}

function systemTheme(): Theme {
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function apply(theme: Theme): void {
  document.documentElement.dataset.theme = theme;
  const button = byId("theme-toggle");
  button.setAttribute(
    "aria-label",
    theme === "dark" ? "Switch to light theme" : "Switch to dark theme",
  );
  button.setAttribute("aria-pressed", String(theme === "dark"));
}

/** Follows the system theme until the visitor picks one, then remembers the choice. */
export function setUpTheme(): void {
  apply(storedTheme() ?? systemTheme());

  byId("theme-toggle").addEventListener("click", () => {
    const next: Theme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    apply(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Not saved; the choice still applies until the page is closed.
    }
  });
}
