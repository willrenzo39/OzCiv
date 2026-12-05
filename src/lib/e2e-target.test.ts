// Session 6.1c's acceptance row 6 (PHASES §8, ruling 6): OZCIV_E2E_URL points the e2e suite at
// another address and starts no server. The function lives beside the suite, in e2e/target.ts.
import { describe, expect, it } from "vitest";
import { e2eTarget } from "../../e2e/target";

const LOCAL = {
  baseURL: "http://localhost:4173",
  webServer: {
    command: "node e2e/serve-out.mjs 4173",
    url: "http://localhost:4173",
    reuseExistingServer: true,
  },
};

describe("e2eTarget (6.1c, ruling 6)", () => {
  it("with OZCIV_E2E_URL set, gives that base address and no server", () => {
    expect(e2eTarget({ OZCIV_E2E_URL: "https://ozciv.vercel.app" })).toEqual({
      baseURL: "https://ozciv.vercel.app",
    });
  });

  it("unset, gives today's address and server command", () => {
    expect(e2eTarget({})).toEqual(LOCAL);
  });

  it("empty, counts as unset", () => {
    expect(e2eTarget({ OZCIV_E2E_URL: "" })).toEqual(LOCAL);
  });

  it("on CI, does not reuse a server already running", () => {
    expect(e2eTarget({ CI: "true" })).toEqual({
      ...LOCAL,
      webServer: { ...LOCAL.webServer, reuseExistingServer: false },
    });
  });
});
