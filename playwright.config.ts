/**
 * Purpose: Playwright config — one mobile-ish project against local dev server.
 * Caller: npx playwright test
 * Dependencies: @playwright/test
 * Main Exports: default config
 * Side Effects: starts/reuses the dev server.
 */

import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/e2e",
  timeout: 120_000,
  use: {
    baseURL: "http://localhost:3100",
    ...devices["Pixel 7"],
  },
  webServer: {
    command: "npm run dev -- --port 3100",
    url: "http://localhost:3100",
    reuseExistingServer: true,
    timeout: 120_000,
  },
});
