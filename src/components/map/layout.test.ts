import { describe, expect, it } from "vitest";
import { bandsFor, layoutFor, zoomButtonPoint } from "./layout";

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
    expect(bandsFor(1280)).toEqual({ top: 0, bottom: 0 });
  });
  it("48 px at the top and 52 px at the foot in the compact layout", () => {
    expect(bandsFor(1279)).toEqual({ top: 48, bottom: 52 });
    expect(bandsFor(900)).toEqual({ top: 48, bottom: 52 });
  });
  it("96 px at the top and 52 px at the foot on a phone", () => {
    expect(bandsFor(899)).toEqual({ top: 96, bottom: 52 });
  });
});

describe("ruling 3: the zoom buttons zoom about the middle of the map area", () => {
  it("is the map element's middle when no bands are reserved", () => {
    expect(zoomButtonPoint(1000, 800, { top: 0, bottom: 0 })).toEqual({
      x: 500,
      y: 400,
    });
  });
  it("moves down by half the difference of the bands", () => {
    expect(zoomButtonPoint(1000, 716, { top: 48, bottom: 52 })).toEqual({
      x: 500,
      y: 356,
    });
  });
});
