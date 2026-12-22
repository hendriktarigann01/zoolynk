/**
 * Purpose: Vitest configuration for pure game-logic unit tests.
 * Caller: npm test
 * Dependencies: vitest
 * Main Exports: default config
 * Side Effects: none.
 */

import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["tests/**/*.test.ts"],
    environment: "node",
  },
});
