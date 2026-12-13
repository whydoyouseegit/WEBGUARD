import { defineConfig } from "@playwright/test"
const baseURL = process.env.PLAYWRIGHT_URL || "http://127.0.0.1:3000"
export default defineConfig({
  testDir: "tests/e2e",
  timeout: 90000,
  workers: 1,
  expect: { timeout: 20000 },
  use: { baseURL, channel: process.env.WG_CHROME || undefined, trace: "retain-on-failure" },
  webServer: { command: "npm run dev", url: baseURL, reuseExistingServer: true, timeout: 90000 },
})
