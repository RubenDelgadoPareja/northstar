import { defineConfig, devices } from "@playwright/test";

const APP_PORT = 4173;
const API_PORT = 8787;

export default defineConfig({
  testDir: "./e2e",
  // Cold starts on constrained machines (CI containers, laptops) choke when
  // several chromium workers inject axe simultaneously; 2 keeps the suite
  // stable without meaningfully slowing it down. CI can raise this.
  workers: process.env.CI ? 4 : 2,
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? "github" : "list",
  use: {
    baseURL: `http://localhost:${APP_PORT}`,
    trace: "on-first-retry",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
  // E2E runs against the real API (built dev-server) and a production build
  // of this app — the same pair that will be deployed.
  webServer: [
    {
      command: "node ../api/dist/dev-server.js",
      url: `http://localhost:${API_PORT}/health`,
      reuseExistingServer: !process.env.CI,
      timeout: 30_000,
    },
    {
      command: "pnpm preview",
      url: `http://localhost:${APP_PORT}`,
      reuseExistingServer: !process.env.CI,
      timeout: 60_000,
    },
  ],
});
