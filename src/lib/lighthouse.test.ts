// PHASES 6.1d, ruling 2 and acceptance row 2: `npm run lighthouse`'s pure parts, on made-up figures.
import { describe, expect, it } from "vitest";
import {
  BAR,
  middle,
  pageFigures,
  siteTarget,
  verdict,
  type PageFigures,
} from "../../tests/lighthouse-lib.mjs";

const passing = (page: string): PageFigures => ({
  page,
  performance: 90,
  accessibility: 95,
  lcp: 2700,
  tbt: 100,
  cls: 0,
  ordinaryLcp: 2500,
});

describe("acceptance row 2: the verdict", () => {
  it("names the bar: Performance 90, Accessibility 95, the ordinary line's largest paint 2,500 ms", () => {
    expect(BAR).toEqual({
      performance: 90,
      accessibility: 95,
      ordinaryLcpMs: 2500,
    });
  });

  it("passes 90, 95 and 2,500 ms on every page", () => {
    const v = verdict(["/", "/regions"].map(passing));
    expect(v.pass).toBe(true);
    expect(v.failures).toEqual([]);
  });

  it("fails a Performance of 89 alone", () => {
    const v = verdict([
      passing("/"),
      { ...passing("/about"), performance: 89 },
    ]);
    expect(v.pass).toBe(false);
    expect(v.failures).toHaveLength(1);
    expect(v.failures[0]).toContain("/about");
    expect(v.failures[0]).toContain("Performance");
  });

  it("fails an Accessibility of 94 alone", () => {
    const v = verdict([{ ...passing("/"), accessibility: 94 }]);
    expect(v.pass).toBe(false);
    expect(v.failures).toHaveLength(1);
    expect(v.failures[0]).toContain("Accessibility");
  });

  it("fails an ordinary-line largest paint of 2,501 ms alone", () => {
    const v = verdict([{ ...passing("/"), ordinaryLcp: 2501 }]);
    expect(v.pass).toBe(false);
    expect(v.failures).toHaveLength(1);
    expect(v.failures[0]).toContain("largest paint");
  });

  it("fails with no pages", () => {
    expect(verdict([]).pass).toBe(false);
  });
});

/** A made-up Lighthouse result with the fields the command reads. */
function lhr(
  performance: number,
  accessibility: number,
  lcp: number,
  tbt: number,
  cls: number,
) {
  return {
    categories: {
      performance: { score: performance },
      accessibility: { score: accessibility },
    },
    audits: {
      "largest-contentful-paint": { numericValue: lcp },
      "total-blocking-time": { numericValue: tbt },
      "cumulative-layout-shift": { numericValue: cls },
    },
  };
}

describe("ruling 2: a page's figures", () => {
  it("gives NaN, and so a failing page, when a run read nothing", () => {
    expect(middle([0.95, Number.NaN, 0.9, 0.96, 0.97])).toBeNaN();
    const runs = [
      lhr(0.95, 1, 2900, 120, 0),
      lhr(0.95, 1, 2900, 120, 0),
      { categories: {}, audits: {} },
      lhr(0.95, 1, 2900, 120, 0),
      lhr(0.95, 1, 2900, 120, 0),
    ];
    const f = pageFigures("/", runs, lhr(1, 1, 900, 0, 0));
    expect(f.performance).toBeNaN();
    expect(verdict([f]).pass).toBe(false);
  });

  it("takes the middle of five values", () => {
    expect(middle([5, 1, 4, 2, 3])).toBe(3);
    expect(middle([0.95, 0.9, 0.9, 0.96, 0.97])).toBe(0.95);
  });

  it("takes each figure's middle value on its own, scores times 100 and rounded", () => {
    const runs = [
      lhr(0.95, 1, 2900, 120, 0),
      lhr(0.9, 1, 2700, 300, 0.001),
      lhr(0.9, 0.98, 3100, 90, 0),
      lhr(0.961, 1, 2800, 150, 0.002),
      lhr(0.974, 1, 2750, 60, 0),
    ];
    const f = pageFigures("/", runs, lhr(0.99, 1, 1150, 20, 0));
    expect(f).toEqual({
      page: "/",
      performance: 95,
      accessibility: 100,
      lcp: 2800,
      tbt: 120,
      cls: 0,
      ordinaryLcp: 1150,
    });
  });

  it("rounds a score of 0.895 to 90", () => {
    const runs = Array.from({ length: 5 }, () => lhr(0.895, 0.945, 1, 1, 0));
    const f = pageFigures("/", runs, lhr(1, 1, 1, 1, 0));
    expect(f.performance).toBe(90);
    expect(f.accessibility).toBe(95);
  });
});

describe("acceptance row 2: the address", () => {
  it("reads OZCIV_E2E_URL's origin when it is set", () => {
    expect(
      siteTarget({ OZCIV_E2E_URL: "https://ozciv.vercel.app/x?y=1" }),
    ).toEqual({ serve: false, origin: "https://ozciv.vercel.app" });
  });

  it("serves out/ when it is unset", () => {
    expect(siteTarget({})).toEqual({ serve: true });
  });

  it("serves out/ when it is empty", () => {
    expect(siteTarget({ OZCIV_E2E_URL: "" })).toEqual({ serve: true });
  });
});
