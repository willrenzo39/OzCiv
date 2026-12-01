import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  bandsFor,
  layoutFor,
  nearestSheet,
  SHEET_FULL,
  SHEET_HALF,
  SHEET_PEEK,
  SHEET_QUERY,
  sheetPx,
  zoomButtonPoint,
} from "./layout";

describe("ruling 1: the layout is chosen by the window's width alone", () => {
  it.each([
    [1440, "desktop"],
    [1280, "desktop"],
    [1279, "compact"],
    [1024, "compact"],
    [900, "compact"],
    [899, "phone"],
    [390, "phone"],
  ] as const)("%i px wide is %s", (width, layout) => {
    expect(layoutFor(width)).toBe(layout);
  });
});

describe("ruling 4: the bands each layout reserves from the map area", () => {
  it("none on the desktop", () => {
    expect(bandsFor(1280, false)).toEqual({ top: 0, right: 0, bottom: 0 });
  });
  it("48 px at the top and 52 px at the foot in the compact layout", () => {
    expect(bandsFor(1279, false)).toEqual({ top: 48, right: 0, bottom: 52 });
    expect(bandsFor(900, false)).toEqual({ top: 48, right: 0, bottom: 52 });
  });
  it("96 px at the top and 52 px at the foot on a phone", () => {
    expect(bandsFor(899, false)).toEqual({ top: 96, right: 0, bottom: 52 });
  });
});

describe("5.1b (§7, shared ruling 3): the panel's band at the right", () => {
  it("is 404 px on the desktop and in the compact layout while a region is selected", () => {
    expect(bandsFor(1440, true)).toEqual({ top: 0, right: 404, bottom: 0 });
    expect(bandsFor(1024, true)).toEqual({ top: 48, right: 404, bottom: 52 });
    expect(bandsFor(900, true)).toEqual({ top: 48, right: 404, bottom: 52 });
  });
  it("is none on a phone when nothing is said of its panel", () => {
    expect(bandsFor(899, true)).toEqual({ top: 96, right: 0, bottom: 52 });
  });
});

describe("5.1c: the phone's bands (§7, shared ruling 3)", () => {
  const phone = (
    arrangement: "sheet" | "side",
    sheet: "peek" | "half" | "full",
  ) => ({ arrangement, sheet, appHeight: 839 });
  it("are the layout's with no selection, whatever the sheet", () => {
    expect(bandsFor(412, false, phone("sheet", "half"))).toEqual({
      top: 96,
      right: 0,
      bottom: 52,
    });
    expect(bandsFor(888, false, phone("side", "half"))).toEqual({
      top: 96,
      right: 0,
      bottom: 52,
    });
  });
  it("add the peek's 184 px at the foot", () => {
    expect(bandsFor(412, true, phone("sheet", "peek"))).toEqual({
      top: 96,
      right: 0,
      bottom: 236,
    });
  });
  it("add the half height, rounded, at half and at full", () => {
    // 52% of 839 is 436.28.
    for (const h of ["half", "full"] as const)
      expect(bandsFor(412, true, phone("sheet", h))).toEqual({
        top: 96,
        right: 0,
        bottom: 488,
      });
  });
  it("are 344 px at the right in a sideways window (ruling 13)", () => {
    expect(bandsFor(888, true, phone("side", "half"))).toEqual({
      top: 96,
      right: 344,
      bottom: 52,
    });
  });
  it("leave the desktop and compact layouts as 5.1b had them", () => {
    expect(bandsFor(1024, true, phone("sheet", "peek"))).toEqual({
      top: 48,
      right: 404,
      bottom: 52,
    });
  });
});

describe("5.1c, ruling 4: the sheet's heights, and where a drag ends", () => {
  it("are 184 px, 52% and 92% of the app's box", () => {
    expect(sheetPx("peek", 800)).toBe(184);
    expect(sheetPx("half", 800)).toBeCloseTo(416);
    expect(sheetPx("full", 800)).toBeCloseTo(736);
  });
  it("ends a drag at the nearest height", () => {
    expect(nearestSheet(200, 800)).toBe("peek");
    expect(nearestSheet(299, 800)).toBe("peek");
    expect(nearestSheet(301, 800)).toBe("half");
    expect(nearestSheet(676, 800)).toBe("full");
    expect(nearestSheet(900, 800)).toBe("full");
  });
});

describe("5.1c, ruling 13: one test of which arrangement", () => {
  it("is the same media query in the CSS and in the constant the page reads", () => {
    const css = readFileSync(
      join(__dirname, "..", "..", "app", "globals.css"),
      "utf8",
    );
    const queries = [
      ...css.matchAll(/@media\s+([^{]*max-aspect-ratio[^{]*)\{/g),
    ].map((m) => m[1].replace(/\s+/g, " ").trim()); // prettier may wrap it
    expect(queries).toEqual([SHEET_QUERY]);
  });

  it("gives the sheet the same three heights in the CSS as the bands use", () => {
    const css = readFileSync(
      join(__dirname, "..", "..", "app", "globals.css"),
      "utf8",
    );
    const height = (name: string) =>
      css.match(
        new RegExp(
          `\\[data-sheet="${name}"\\]\\s*\\{\\s*--sheet-h:\\s*([^;]+);`,
        ),
      )?.[1];
    expect(height("peek")).toBe(`${SHEET_PEEK}px`);
    expect(height("half")).toBe(`${SHEET_HALF * 100}%`);
    expect(height("full")).toBe(`${SHEET_FULL * 100}%`);
  });
});

describe("ruling 3: the zoom buttons zoom about the middle of the map area", () => {
  it("is the map element's middle when no bands are reserved", () => {
    expect(zoomButtonPoint(1000, 800, { top: 0, right: 0, bottom: 0 })).toEqual(
      {
        x: 500,
        y: 400,
      },
    );
  });
  it("moves down by half the difference of the bands", () => {
    expect(
      zoomButtonPoint(1000, 716, { top: 48, right: 0, bottom: 52 }),
    ).toEqual({
      x: 500,
      y: 356,
    });
  });
  it("moves left by half the right band (5.1b)", () => {
    expect(
      zoomButtonPoint(1268, 848, { top: 0, right: 404, bottom: 0 }),
    ).toEqual({ x: 432, y: 424 });
  });
});
