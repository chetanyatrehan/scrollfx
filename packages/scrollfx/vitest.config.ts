import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    // jsdom gives tests a document and window, which the scroll engine needs.
    environment: "jsdom",
    include: ["tests/**/*.test.ts"],
  },
});
