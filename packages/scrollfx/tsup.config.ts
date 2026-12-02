import { defineConfig } from "tsup";

export default defineConfig([
  {
    // npm consumers: ES modules + CommonJS with type declarations. Both entries
    // are built together with code splitting, so "scrollfx" and "scrollfx/react"
    // share one engine instead of each bundling its own copy.
    entry: { index: "src/index.ts", react: "src/react.ts" },
    format: ["esm", "cjs"],
    splitting: true,
    external: ["react"],
    dts: true,
    // The three configs build in parallel, so only this one cleans, and it
    // keeps the files the other two write.
    clean: ["!scrollfx.global.js", "!style.css"],
    target: "es2022",
  },
  {
    // CDN consumers: one minified file that sets window.scrollfx and starts itself.
    entry: { scrollfx: "src/cdn.ts" },
    format: ["iife"],
    globalName: "scrollfx",
    minify: true,
    target: "es2022",
  },
  {
    entry: { style: "src/style.css" },
    minify: true,
  },
]);
