import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";

const library = (path: string) =>
  fileURLToPath(new URL(`../../packages/scrollfx/${path}`, import.meta.url));

export default defineConfig({
  resolve: {
    // Use the library's source, so the site always shows the current code and
    // edits to the library reload the page without a separate build step.
    alias: [
      { find: "@chetanyatrehan/scrollfx/style.css", replacement: library("src/style.css") },
      { find: /^@chetanyatrehan\/scrollfx$/, replacement: library("src/index.ts") },
    ],
  },
  build: {
    target: "es2022",
  },
});
