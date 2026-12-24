import { defineConfig, devices } from "@playwright/test";

/**
 * End-to-end tests run against the REAL backend (http://localhost:8095 must be running - start.bat/start.sh or
 * `java -jar backend/target/*.jar`) and a Vite dev server on 5178 (reused if already running).
 */
export default defineConfig({
  testDir: "./e2e",
  timeout: 180_000,
  expect: { timeout: 30_000 },
  retries: 0,
  reporter: [["list"]],
  use: {
    baseURL: process.env.E2E_BASE_URL ?? "http://localhost:5178",
    trace: "retain-on-failure",
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "mobile", use: { ...devices["Pixel 7"] }, testMatch: /smoke|reader/ },
  ],
  webServer: {
    command: "npx vite --port 5178",
    url: "http://localhost:5178",
    reuseExistingServer: true,
    timeout: 120_000,
  },
});
