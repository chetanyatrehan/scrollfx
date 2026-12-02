import { defineConfig } from "tsup";

export default defineConfig([
  {
    // npm consumers: ES modules + CommonJS with type declarations.
    entry: { index: "src/index.ts" },
    format: ["esm", "cjs"],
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
