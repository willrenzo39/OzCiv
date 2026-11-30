import { describe, expect, it } from "vitest";
import { rgbCss } from "../../lib/colour";
import {
  FEATURE_FOREST,
  FEATURE_HILLS,
  FEATURE_MOUNTAINS,
  FEATURE_SALT_LAKE,
  KIND_INSET,
  KIND_LAND,
} from "../../lib/data";
import { coreOpacity, hexFill } from "../../lib/fills";
import { hexCentre } from "../../lib/hex";
import { siteData } from "../../test/site-files";
import { buildScene, isLandAt } from "./scene";

const data = siteData();
const terrain = { layer: "terrain", hz: "cyclones", badge: null } as const;
const scene = buildScene(data, terrain);
const { kind, feature } = {
  kind: data.hexes.kind,
  feature: data.terrain.feature,
};

describe("the scene the base canvas draws from", () => {
  it("puts every land hex in exactly one fill group, with 4.2a's fill written out", () => {
    const seen = new Map<number, string>();
    for (const group of scene.landFills) {
      for (const id of group.ids) {
        expect(seen.has(id)).toBe(false);
        seen.set(id, group.style);
      }
    }
    const land = data.hexes.kind.filter((k) => k === KIND_LAND).length;
    expect(seen.size).toBe(land);
    for (const [id, style] of seen)
      expect(style).toBe(rgbCss(hexFill(data, terrain, id)));
    // Grouping by the written colour is what keeps the draw calls few.
    expect(scene.landFills.length).toBeLessThan(land / 10);
  });

  it("keeps the four inset hexes apart, drawn in their own step", () => {
    expect(scene.insets.map((i) => i.id).sort((a, b) => a - b)).toEqual(
      data.hexes.kind
        .map((k, id) => (k === KIND_INSET ? id : -1))
        .filter((id) => id >= 0),
    );
    for (const inset of scene.insets)
      expect(inset.fill).toBe(rgbCss(hexFill(data, terrain, inset.id)));
  });

  it("gives hex 11169 a settlement core at 0.88", () => {
    const group = scene.cores.find((g) => g.ids.includes(11169));
    expect(group?.alpha).toBeCloseTo(0.88, 3);
  });

  it("draws no core under 0.04 and no glyph where the core is above 0.37", () => {
    for (const g of scene.cores) expect(g.alpha).toBeGreaterThanOrEqual(0.04);
    const glyphed = [
      ...scene.glyphs.mountains,
      ...scene.glyphs.hills,
      ...scene.glyphs.forest,
      ...scene.glyphs.saltLake,
    ];
    expect(glyphed.length).toBeGreaterThan(0);
    for (const id of glyphed)
      expect(coreOpacity(data.hexes.pop[id])).toBeLessThanOrEqual(0.37);
  });

  it("draws forest's triangles only where the hex has no hills or mountains", () => {
    for (const id of scene.glyphs.forest) {
      expect(feature[id] & FEATURE_FOREST).toBeTruthy();
      expect(feature[id] & (FEATURE_HILLS | FEATURE_MOUNTAINS)).toBe(0);
    }
    for (const id of scene.glyphs.hills)
      expect(feature[id] & FEATURE_MOUNTAINS).toBe(0);
    for (const id of scene.glyphs.saltLake)
      expect(feature[id] & FEATURE_SALT_LAKE).toBeTruthy();
    for (const id of scene.glyphs.alpineCaps) {
      expect(scene.glyphs.mountains).toContain(id);
      expect(data.terrain.terrain[id]).toBe(5);
    }
  });

  it("holds each hex's centre in map units", () => {
    for (const id of [0, 2469, 11169, 12059]) {
      const c = hexCentre(data.hexes.q[id], data.hexes.r[id]);
      expect(scene.x[id]).toBeCloseTo(c.x, 12);
      expect(scene.y[id]).toBeCloseTo(c.y, 12);
    }
  });

  it("knows which lattice positions are land or inset hexes, for the sea dots", () => {
    const { q, r } = data.hexes;
    for (let id = 0; id < data.hexes.count; id++) {
      const land = kind[id] === KIND_LAND || kind[id] === KIND_INSET;
      expect(isLandAt(scene, q[id], r[id])).toBe(land);
    }
    expect(isLandAt(scene, 10000, 10000)).toBe(false);
  });
});
