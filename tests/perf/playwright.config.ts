import { defineConfig, devices } from "@playwright/test";

const port = 4174;

// `npm run perf` (session 4.2b, ruling 8): the frame-time run on the built site (`npm run build`
// first). Not part of `npm run test:e2e` and not run in CI: a timing is not a test of the code.
// One worker, so the two runs never share the processor.
export default defineConfig({
  testDir: ".",
  workers: 1,
  fullyParallel: false,
  timeout: 180_000,
  reporter: "list",
  use: { baseURL: `http://localhost:${port}` },
  projects: [
    {
      name: "desktop",
      use: {
        ...devices["Desktop Chrome"],
        viewport: { width: 1440, height: 900 },
      },
    },
    { name: "phone", use: { ...devices["Pixel 7"] } },
  ],
  webServer: {
    command: `node e2e/serve-out.mjs ${port}`,
    cwd: "../..",
    url: `http://localhost:${port}`,
    reuseExistingServer: false,
  },
});
