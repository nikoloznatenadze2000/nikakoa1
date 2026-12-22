import { defineConfig, devices } from "@playwright/test";

const port = Number(process.env.E2E_PORT ?? 3100);
const url = process.env.TEST_DATABASE_URL ?? "postgresql://linguapro:linguapro@localhost:5432/linguapro_test";

// Runs against a production build (npm run build) and the test database.
export default defineConfig({
  testDir: "tests/e2e",
  timeout: 60_000,
  workers: 2,
  reporter: [["list"]],
  use: {
    actionTimeout: 8_000,
    baseURL: `http://localhost:${port}`,
    trace: "retain-on-failure",
    launchOptions: process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : undefined,
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "phone", use: { ...devices["Pixel 7"] }, testMatch: /responsive/ },
  ],
  webServer: {
    command: `npx next start -p ${port}`,
    url: `http://localhost:${port}/api/health`,
    reuseExistingServer: false,
    env: { DATABASE_URL: url, APP_URL: `http://localhost:${port}`, ANTHROPIC_API_KEY: "", STORAGE_DRIVER: "local", STORAGE_DIR: "./storage/audio" },
  },
});
