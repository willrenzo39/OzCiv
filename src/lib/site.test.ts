// Session 6.1c's acceptance row 2 (PHASES §8, ruling 4): the site's address from one place.
import { describe, expect, it } from "vitest";
import { siteUrl } from "./site";

describe("siteUrl (6.1c, ruling 4)", () => {
  it("is OZCIV_SITE_URL when it is set", () => {
    expect(siteUrl({ OZCIV_SITE_URL: "https://ozciv.example" })).toBe(
      "https://ozciv.example",
    );
  });

  it("is https:// and the host's production address when only that is set", () => {
    expect(siteUrl({ VERCEL_PROJECT_PRODUCTION_URL: "ozciv.vercel.app" })).toBe(
      "https://ozciv.vercel.app",
    );
  });

  it("is http://localhost:3000 when neither is set", () => {
    expect(siteUrl({})).toBe("http://localhost:3000");
  });

  it("lets the override win over the host's variable", () => {
    expect(
      siteUrl({
        OZCIV_SITE_URL: "https://ozciv.example",
        VERCEL_PROJECT_PRODUCTION_URL: "ozciv.vercel.app",
      }),
    ).toBe("https://ozciv.example");
  });

  it("counts an empty value as not set", () => {
    expect(
      siteUrl({
        OZCIV_SITE_URL: "",
        VERCEL_PROJECT_PRODUCTION_URL: "ozciv.vercel.app",
      }),
    ).toBe("https://ozciv.vercel.app");
    expect(
      siteUrl({ OZCIV_SITE_URL: "", VERCEL_PROJECT_PRODUCTION_URL: "" }),
    ).toBe("http://localhost:3000");
  });
});
