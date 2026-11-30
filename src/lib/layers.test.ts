import { describe, expect, it } from "vitest";
import { applyShade, mix, parseHex, rgbCss, rgbHex } from "./colour";
import { HAZARDS, LAYERS, layerForKey, layerYield } from "./layers";
import { BORDERS, lineWidth } from "./tokens";

describe("the nine layers (4.2a, ruling 8)", () => {
  it("are in order with the keys 1 to 9 and their icons", () => {
    expect(LAYERS.map((l) => [l.key, l.name, l.icon])).toEqual([
      [1, "Terrain", "terrain"],
      [2, "Gold", "gold"],
      [3, "Food", "food"],
      [4, "Production", "production"],
      [5, "Science", "science"],
      [6, "Housing", "housing"],
      [7, "Population", "population"],
      [8, "Hazards", "hazard"],
      [9, "Badges", "badges"],
    ]);
  });

  it("are chosen by the keys 1 to 9, not from 0", () => {
    expect(layerForKey("1")).toBe("terrain");
    expect(layerForKey("9")).toBe("badges");
    expect(layerForKey("0")).toBeNull();
    expect(layerForKey("a")).toBeNull();
  });

  it("read the Housing yield as `housing` and Declared disasters as `hazard`", () => {
    expect(layerYield("housing", "cyclones")).toBe("housing");
    expect(layerYield("hazards", "declared")).toBe("hazard");
    expect(layerYield("hazards", "fire")).toBeNull();
    expect(HAZARDS.map((h) => h.id)).toEqual(["cyclones", "fire", "declared"]);
  });
});

describe("colour arithmetic", () => {
  it("mixes linearly and rounds only when written out", () => {
    const c = mix(parseHex("#000000"), parseHex("#ffffff"), 0.5);
    expect(c).toEqual([127.5, 127.5, 127.5]);
    expect(rgbCss(c)).toBe("rgb(128, 128, 128)");
    expect(rgbHex(applyShade(parseHex("#cf5a33"), -0.15))).toBe("#b04d2b");
  });

  it("holds a border's width between its limits", () => {
    expect(lineWidth(BORDERS.territory.width, 5)).toBe(0.5);
    expect(lineWidth(BORDERS.state.width, 20)).toBeCloseTo(1.6, 12);
    expect(lineWidth(BORDERS.coastEdge.width, 90)).toBe(6);
  });
});
