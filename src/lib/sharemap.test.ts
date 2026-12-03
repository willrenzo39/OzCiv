// PHASES 5.2c, acceptance row 2: the share card's map (ruling 4), a pure function of the site files
// that returns an SVG string. The SVG is the card's map box: SHARE_MAP.width by SHARE_MAP.height,
// laid at the card's x = SHARE_MAP.left, with the middle of the territory's box at the card's
// point (914, 315).
import { describe, expect, it } from "vitest";
import { siteData } from "../test/site-files";
import { rgbCss } from "./colour";
import { terrainFill } from "./fills";
import { hexCentre } from "./hex";
import { SHARE_MAP, shareMapSvg, shareMapView } from "./sharemap";
import { buildTopology, regionIndexOf } from "./topology";
import { territoryBox } from "./view";

const data = siteData();
const topo = buildTopology(data);
const index = (code: string) => regionIndexOf(topo, code);

type Subpath = { fill: string; x: number; y: number; radius: number };

/** Every closed hexagon of a filled path: its fill, centre and corner radius in SVG px. */
function hexagons(svg: string): Subpath[] {
  const found: Subpath[] = [];
  for (const m of svg.matchAll(/<path\b([^>]*)\/?>/g)) {
    const attrs = m[1];
    const fill = /\bfill="([^"]+)"/.exec(attrs)?.[1];
    const d = /\bd="([^"]+)"/.exec(attrs)?.[1];
    if (!fill || fill === "none" || !d) continue;
    for (const part of d.split("M").slice(1)) {
      const n = (part.match(/-?[0-9.]+/g) ?? []).map(Number);
      if (n.length !== 12) continue;
      let x = 0;
      let y = 0;
      for (let i = 0; i < 12; i += 2) {
        x += n[i] / 6;
        y += n[i + 1] / 6;
      }
      found.push({ fill, x, y, radius: Math.hypot(n[0] - x, n[1] - y) });
    }
  }
  return found;
}

describe("acceptance row 2: the share map", () => {
  it("Sydney Inner City: s is 46, centred on hex 11169, whose terrain fill is at the middle", () => {
    const i = index("11703");
    const view = shareMapView(data, i);
    const seat = data.regions.regions[i].seatHex;
    expect(seat).toBe(11169);
    const c = hexCentre(data.hexes.q[seat], data.hexes.r[seat]);
    expect(view.s).toBe(46);
    expect(view.cx).toBeCloseTo(c.x, 9);
    expect(view.cy).toBeCloseTo(c.y, 9);

    const svg = shareMapSvg(data, i);
    expect(svg.startsWith("<svg")).toBe(true);
    expect(svg).toContain(`width="${SHARE_MAP.width}"`);
    expect(svg).toContain(`height="${SHARE_MAP.height}"`);
    // The card's point (914, 315) is the SVG's middle point.
    expect(SHARE_MAP.left + SHARE_MAP.middleX).toBe(914);
    expect(SHARE_MAP.middleY).toBe(315);
    const atMiddle = hexagons(svg).filter(
      (h) =>
        Math.abs(h.x - SHARE_MAP.middleX) < 0.5 &&
        Math.abs(h.y - SHARE_MAP.middleY) < 0.5 &&
        h.radius > 0.95 * (46 / Math.sqrt(3)),
    );
    expect(atMiddle.map((h) => h.fill)).toContain(
      rgbCss(terrainFill(data, 11169)),
    );
  });

  it("East Pilbara: s is under 46, by the ruling's fit, and the whole territory is inside", () => {
    const i = index("51002");
    const view = shareMapView(data, i);
    const box = territoryBox(data, topo, i);
    const fit = Math.min(
      46,
      (0.55 * 532) / (box.maxX - box.minX + 2),
      (0.55 * 630) / (box.maxY - box.minY + 2),
    );
    expect(view.s).toBeLessThan(46);
    expect(view.s).toBeCloseTo(fit, 9);
    expect(view.cx).toBeCloseTo((box.minX + box.maxX) / 2, 9);
    expect(view.cy).toBeCloseTo((box.minY + box.maxY) / 2, 9);
    for (const id of topo.regionHexes[i]) {
      const c = hexCentre(data.hexes.q[id], data.hexes.r[id]);
      const x = SHARE_MAP.middleX + (c.x - view.cx) * view.s;
      const y = SHARE_MAP.middleY + (c.y - view.cy) * view.s;
      expect(x - view.s / 2).toBeGreaterThanOrEqual(0);
      expect(x + view.s / 2).toBeLessThanOrEqual(SHARE_MAP.width);
      expect(y - view.s / Math.sqrt(3)).toBeGreaterThanOrEqual(0);
      expect(y + view.s / Math.sqrt(3)).toBeLessThanOrEqual(SHARE_MAP.height);
    }
  });

  it("holds no <text>, for any region", () => {
    for (const code of ["11703", "51002", "90101"])
      expect(shareMapSvg(data, index(code))).not.toMatch(/<text\b/);
  });
});
