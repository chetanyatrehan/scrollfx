import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { defineConfig, type Plugin } from "vite";

const here = (path: string) => fileURLToPath(new URL(path, import.meta.url));
const library = (path: string) => here(`../../packages/scrollfx/${path}`);

/** Every page of the site. Each folder's index.html becomes a clean URL such as /docs/. */
const PAGES = ["index", "animations", "demo", "docs", "from-aos"] as const;

/**
 * Inserts shared markup (header, footer) into each page at build time, so the
 * pages stay plain static HTML with no client-side templating.
 *
 * `<!-- partial:header -->` is replaced by partials/header.html. The page's
 * `<body data-page="docs">` marks its own nav link with aria-current="page".
 */
function partials(): Plugin {
  return {
    name: "scrollfx-partials",
    transformIndexHtml: {
      order: "pre",
      handler(html) {
        const page = /<body[^>]*data-page="([\w-]+)"/.exec(html)?.[1];
        return html
          .replace(/<!--\s*partial:([\w-]+)\s*-->/g, (_, name: string) =>
            readFileSync(here(`partials/${name}.html`), "utf8"),
          )
          .replace(`data-nav="${page}"`, `data-nav="${page}" aria-current="page"`);
      },
    },
  };
}

export default defineConfig({
  plugins: [partials()],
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
    rollupOptions: {
      input: Object.fromEntries(
        PAGES.map((page) => [page, here(page === "index" ? "index.html" : `${page}/index.html`)]),
      ),
    },
  },
});
