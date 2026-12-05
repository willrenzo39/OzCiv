import { describe, expect, it } from "vitest";
import {
  CELL_BOX,
  nationalView,
  screenToMap,
  type Viewport,
} from "../../lib/view";
import {
  backingPixels,
  backingScale,
  baseCovers,
  CANVAS_MAX_PIXELS,
  baseTransform,
  CLICK_SLOP,
  easeOut,
  forcedRedraw,
  isDoubleClick,
  marginFor,
  panBy,
  wheelFactor,
  zoomAbout,
} from "./camera";

const vp: Viewport = {
  width: 1000,
  height: 800,
  bands: { top: 0, right: 0, bottom: 0 },
  windowWidth: 1000,
};

describe("panning", () => {
  it("moves the middle by the drag divided by s, the other way", () => {
    const v = panBy(vp, { cx: 16, cy: 76.21, s: 30 }, -200, 0);
    expect(v.cx).toBeCloseTo(16 + 200 / 30, 10);
    expect(v.cy).toBeCloseTo(76.21, 10);
  });

  it("keeps the middle inside the box round every cell's centre", () => {
    const v = panBy(vp, { cx: 16, cy: 76.21, s: 30 }, -100000, 100000);
    expect(v.cx).toBe(CELL_BOX.maxX);
    expect(v.cy).toBe(CELL_BOX.minY);
  });
});

describe("zooming about a point", () => {
  it("leaves the map point under the pointer where it was", () => {
    const before = { cx: 16, cy: 76.21, s: 30 };
    const p = screenToMap(before, vp, 700, 250);
    const after = zoomAbout(vp, before, 700, 250, 1.37);
    expect(after.s).toBeCloseTo(30 * 1.37, 10);
    const q = screenToMap(after, vp, 700, 250);
    expect(q.x).toBeCloseTo(p.x, 10);
    expect(q.y).toBeCloseTo(p.y, 10);
  });

  it("holds s between the national view's and 90", () => {
    const v = { cx: 16, cy: 76.21, s: 30 };
    expect(zoomAbout(vp, v, 500, 400, 1000).s).toBe(90);
    expect(zoomAbout(vp, v, 500, 400, 0.0001).s).toBeCloseTo(
      nationalView(vp).s,
      12,
    );
  });
});

describe("the wheel", () => {
  it("zooms in for a negative delta and out for a positive one, by the same amount", () => {
    const zin = wheelFactor(-100, 0, false);
    const zout = wheelFactor(100, 0, false);
    expect(zin).toBeGreaterThan(1);
    expect(zin * zout).toBeCloseTo(1, 12);
  });

  it("reads a delta in lines as 16 px each, and a trackpad pinch more strongly", () => {
    expect(wheelFactor(-3, 1, false)).toBeCloseTo(wheelFactor(-48, 0, false));
    expect(wheelFactor(-10, 0, true)).toBeGreaterThan(
      wheelFactor(-10, 0, false),
    );
  });
});

describe("the base canvas as a bitmap", () => {
  const size = { width: 1000, height: 800 };
  const margin = marginFor(size);
  const drawn = { cx: 16, cy: 76.21, s: 30 };

  it("chooses a margin of half the map element on each side", () => {
    expect(margin).toEqual({ x: 500, y: 400 });
  });

  it("sits at minus the margin when the view is the one it was drawn at", () => {
    expect(baseTransform(drawn, margin, drawn, size)).toEqual({
      tx: -500,
      ty: -400,
      k: 1,
    });
  });

  it("puts every map point where the view would draw it", () => {
    const view = { cx: 18.3, cy: 75.1, s: 41 };
    const t = baseTransform(drawn, margin, view, size);
    // A map point on the base canvas at (bx, by) CSS px…
    const p = { x: 20, y: 77 };
    const bx = (p.x - drawn.cx) * drawn.s + margin.x + size.width / 2;
    const by = (p.y - drawn.cy) * drawn.s + margin.y + size.height / 2;
    // …appears on screen where the view puts it.
    expect(t.tx + t.k * bx).toBeCloseTo(
      (p.x - view.cx) * view.s + size.width / 2,
      9,
    );
    expect(t.ty + t.k * by).toBeCloseTo(
      (p.y - view.cy) * view.s + size.height / 2,
      9,
    );
  });

  it("covers the map element until the drag passes the margin", () => {
    const near = baseTransform(drawn, margin, panBy(vp, drawn, 499, 0), size);
    const far = baseTransform(drawn, margin, panBy(vp, drawn, 501, 0), size);
    expect(baseCovers(near, margin, size)).toBe(true);
    expect(baseCovers(far, margin, size)).toBe(false);
  });

  it("is redrawn mid-gesture when s passes twice or half the s it was drawn at, or it stops covering", () => {
    const t = baseTransform(drawn, margin, drawn, size);
    expect(forcedRedraw(30, 60, t, margin, size)).toBe(false);
    expect(forcedRedraw(30, 60.01, t, margin, size)).toBe(true);
    expect(forcedRedraw(30, 15, t, margin, size)).toBe(false);
    expect(forcedRedraw(30, 14.99, t, margin, size)).toBe(true);
    const far = baseTransform(drawn, margin, panBy(vp, drawn, 501, 0), size);
    expect(forcedRedraw(30, 30, far, margin, size)).toBe(true);
  });
});

describe("clicks", () => {
  it("counts a press that moves less than 6 px as a click", () => {
    expect(CLICK_SLOP).toBe(6);
  });

  it("counts a second click within 300 ms and 20 px as a double click", () => {
    const first = { t: 1000, x: 100, y: 100 };
    expect(isDoubleClick(first, { t: 1250, x: 110, y: 105 })).toBe(true);
    expect(isDoubleClick(first, { t: 1350, x: 100, y: 100 })).toBe(false);
    expect(isDoubleClick(first, { t: 1100, x: 140, y: 100 })).toBe(false);
    expect(isDoubleClick(null, { t: 1100, x: 100, y: 100 })).toBe(false);
  });
});

describe("the easing of DESIGN.md §2.7", () => {
  it("is cubic-bezier(0.2, 0.8, 0.2, 1): 0 at 0, 1 at 1, rising, and fast at first", () => {
    expect(easeOut(0)).toBe(0);
    expect(easeOut(1)).toBe(1);
    let last = 0;
    for (let i = 1; i <= 100; i++) {
      const e = easeOut(i / 100);
      expect(e).toBeGreaterThanOrEqual(last);
      last = e;
    }
    expect(easeOut(0.5)).toBeGreaterThan(0.85);
  });
});

// PHASES 6.3a-2, ruling 4: the canvases' backing scale. A fine pointer keeps min(2, density); a
// coarse one is held under Safari's 16,777,216-pixel canvas, rounded as the controller rounds it.
const pixels = (css: { width: number; height: number }, scale: number) =>
  backingPixels(css.width, scale) * backingPixels(css.height, scale);

describe("6.3a-2 row 5: the scale, as numbers", () => {
  it("a fine pointer keeps min(2, density) at every size", () => {
    for (const css of [
      { width: 780, height: 1688 },
      { width: 2048, height: 2628 },
      { width: 2880, height: 1800 },
      { width: 5000, height: 3000 },
    ])
      for (const density of [1, 1.5, 2, 3])
        expect(backingScale(css, density, false)).toBe(Math.min(2, density));
  });

  it("a phone's base canvas at density 3 keeps 2", () => {
    expect(backingScale({ width: 780, height: 1688 }, 3, true)).toBe(2);
  });

  it("a large tablet's base canvas fits, and not by much", () => {
    const css = { width: 2048, height: 2628 };
    // The plain square root is over once rounded: 3,616 × 4,640.
    expect(pixels(css, Math.sqrt(CANVAS_MAX_PIXELS / (2048 * 2628)))).toBe(
      16_778_240,
    );
    const scale = backingScale(css, 2, true);
    expect(pixels(css, scale)).toBeLessThanOrEqual(CANVAS_MAX_PIXELS);
    expect(pixels(css, scale)).toBeGreaterThan(16_000_000);
  });
});

describe("6.3a-2 row 6: the scale, never over", () => {
  it("a coarse pointer's canvas is at most 16,777,216 pixels, rounded", () => {
    expect(CANVAS_MAX_PIXELS).toBe(16_777_216);
    for (let width = 600; width <= 4000; width += 85)
      for (let height = 600; height <= 4000; height += 85)
        for (const density of [1, 2, 3]) {
          const css = { width, height };
          expect(
            pixels(css, backingScale(css, density, true)),
            `${width} × ${height} at ${density}`,
          ).toBeLessThanOrEqual(CANVAS_MAX_PIXELS);
        }
  });
});
