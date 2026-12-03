// 5.1f, ruling 5: a zoom that brings a map point to a screen point.
import { describe, expect, it } from "vitest";
import { mapToScreen, nationalView, type Viewport } from "../../lib/view";
import { zoomBringing } from "./camera";

const vp: Viewport = {
  width: 1440,
  height: 852,
  bands: { top: 0, right: 404, bottom: 0 },
  windowWidth: 1440,
};
const from = { cx: 20, cy: 76.21, s: 30 };

describe("5.1f, ruling 5: zooming about the first click's map point", () => {
  it("ends at s × factor with the map point under the pointer", () => {
    const at = { x: 10, y: 70 };
    const v = zoomBringing(vp, from, at, 576, 340, 1.5);
    expect(v.s).toBe(45);
    const p = mapToScreen(v, vp, at.x, at.y);
    expect(p.x).toBeCloseTo(576, 9);
    expect(p.y).toBeCloseTo(340, 9);
  });

  it("starts where the map is: at k = 0 the view is unchanged", () => {
    const v = zoomBringing(vp, from, { x: 10, y: 70 }, 576, 340, 1.5, 0);
    expect(v.cx).toBeCloseTo(from.cx, 9);
    expect(v.cy).toBeCloseTo(from.cy, 9);
    expect(v.s).toBeCloseTo(from.s, 9);
  });

  it("holds s to the limits", () => {
    const v = zoomBringing(vp, from, { x: 10, y: 70 }, 576, 340, 1 / 100);
    expect(v.s).toBe(nationalView(vp).s);
    expect(zoomBringing(vp, from, { x: 10, y: 70 }, 576, 340, 100).s).toBe(90);
  });
});
