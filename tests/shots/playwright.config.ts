import { defineConfig, devices } from "@playwright/test";

const port = 4175;

// `npm run shots` (session 4.2e, ruling 7): the sixteen pictures of the built site (`npm run build`
// first), written to reports/renderer/ for Renzo's eye. Not part of `npm run test:e2e`: nothing
// here compares pixels.
export default defineConfig({
  testDir: ".",
  workers: 1,
  fullyParallel: false,
  reporter: "list",
  use: {
    baseURL: `http://localhost:${port}`,
    ...devices["Desktop Chrome"],
    deviceScaleFactor: 1,
  },
  webServer: {
    command: `node e2e/serve-out.mjs ${port}`,
    cwd: "../..",
    url: `http://localhost:${port}`,
    reuseExistingServer: false,
  },
});
