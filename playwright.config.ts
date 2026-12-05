import { defineConfig, devices } from "@playwright/test";
import { e2eTarget } from "./e2e/target";

// Tests run against the built static export (`npm run build` first), not the dev server; or, with
// OZCIV_E2E_URL set, against that address (PHASES 6.1c, ruling 6).
const { baseURL, webServer } = e2eTarget(process.env);

export default defineConfig({
  testDir: "e2e",
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  use: { baseURL },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "phone", use: { ...devices["Pixel 7"] } },
  ],
  webServer,
});
