// Where the e2e suite points (PHASES 6.1c, ruling 6). With OZCIV_E2E_URL set, its value is the base
// address and no server is started (6.3 runs the suite against the deployed site); unset or empty,
// the suite serves out/ as before. Pure, so a unit test holds it without loading Playwright.
const PORT = 4173;

type Env = Record<string, string | undefined>;

export type E2eTarget = {
  baseURL: string;
  webServer?: { command: string; url: string; reuseExistingServer: boolean };
};

export function e2eTarget(env: Env): E2eTarget {
  if (env.OZCIV_E2E_URL) return { baseURL: env.OZCIV_E2E_URL };
  const url = `http://localhost:${PORT}`;
  return {
    baseURL: url,
    webServer: {
      command: `node e2e/serve-out.mjs ${PORT}`,
      url,
      reuseExistingServer: !env.CI,
    },
  };
}
