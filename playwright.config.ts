import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/browser",
  fullyParallel: true,
  workers: 2,
  use: { baseURL: "http://127.0.0.1:3100", trace: "retain-on-failure" },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 1000 } } },
    { name: "mobile", use: { ...devices["iPhone 13"], defaultBrowserType: "chromium" } },
  ],
  // Browser tests run against their own demo-only database, so real venues imported locally (npm run db:real) don't change expected counts.
  webServer: {
    command: "node --experimental-strip-types scripts/seed-demo.ts && npm run dev -- --hostname 127.0.0.1 --port 3100",
    env: { QUIET_CUE_DB_PATH: "data/e2e-demo.sqlite" },
    url: "http://127.0.0.1:3100", reuseExistingServer: false, timeout: 120000,
  },
});