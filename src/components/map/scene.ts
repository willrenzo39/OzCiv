// What the base canvas draws, worked out once per site data and layer (session 4.2b, ruling 3):
// each hex's centre, its fill written out and grouped by colour, the settlement cores grouped by
// opacity, which glyph each hex carries, and a lattice table for the sea dots. Grouping by the
// written colour keeps the draw calls to a few hundred per redraw instead of one per hex, and
// changes no pixel: a fill is rounded to whole channels when it is written out either way.
import { rgbCss } from "../../lib/colour";
import {
  FEATURE_FOREST,
  FEATURE_HILLS,
  FEATURE_MOUNTAINS,
  FEATURE_SALT_LAKE,
  KIND_COAST_RING,
  KIND_INSET,
  KIND_LAND,
  KIND_SEA_WONDER,
  type FirstStage,
  type HexFile,
} from "../../lib/data";
import { coreDrawn, coreOpacity, hexFill } from "../../lib/fills";
import type { LayerChoice } from "../../lib/layers";
import { CORE } from "../../lib/tokens";

export type FillGroup = { style: string; ids: number[] };
export type CoreGroup = { alpha: number; ids: number[] };

export type Glyphs = {
  mountains: number[];
  alpineCaps: number[];
  hills: number[];
  forest: number[];
  saltLake: number[];
};

export type InsetHex = { id: number; fill: string; core: number };

/** What the base canvas needs, whatever the colours stand for: the game draws its board with it too. */
export type BaseScene = {
  /** Centres in map units, by hex id. */
  x: Float64Array;
  y: Float64Array;
  /** Coast-ring and sea-wonder cells: all `shallow`. */
  shallow: FillGroup;
  /** Land hexes (kind 0), grouped by their fill as written out. */
  landFills: FillGroup[];
  /** Settlement cores of land hexes, grouped by opacity to three decimals. Empty off the terrain view. */
  cores: CoreGroup[];
  /** Land hexes by glyph. Empty off the terrain view. */
  glyphs: Glyphs;
  /** The inset hexes, drawn in their own step. */
  insets: InsetHex[];
  /** Hex ids whose glyph an inset carries, by kind; kept apart from the land glyphs. */
  insetGlyphs: Glyphs;
  /** Lattice table: 1 where (q, r) is a land or inset hex. */
  lattice: {
    q0: number;
    r0: number;
    cols: number;
    rows: number;
    land: Uint8Array;
  };
};

export type Scene = BaseScene & { choice: LayerChoice };

/** Each hex's centre, and the lattice table. */
export function layOut({
  count,
  q,
  r,
  kind,
}: Pick<HexFile, "count" | "q" | "r" | "kind">): Pick<
  BaseScene,
  "x" | "y" | "lattice"
> {
  const x = new Float64Array(count);
  const y = new Float64Array(count);
  let qMin = Infinity;
  let qMax = -Infinity;
  let rMin = Infinity;
  let rMax = -Infinity;
  for (let id = 0; id < count; id++) {
    x[id] = q[id] + r[id] / 2;
    y[id] = (r[id] * Math.sqrt(3)) / 2;
    qMin = Math.min(qMin, q[id]);
    qMax = Math.max(qMax, q[id]);
    rMin = Math.min(rMin, r[id]);
    rMax = Math.max(rMax, r[id]);
  }
  const cols = qMax - qMin + 1;
  const rows = rMax - rMin + 1;
  const land = new Uint8Array(cols * rows);
  for (let id = 0; id < count; id++) {
    if (kind[id] === KIND_LAND || kind[id] === KIND_INSET)
      land[(r[id] - rMin) * cols + (q[id] - qMin)] = 1;
  }
  return { x, y, lattice: { q0: qMin, r0: rMin, cols, rows, land } };
}

export const emptyGlyphs = (): Glyphs => ({
  mountains: [],
  alpineCaps: [],
  hills: [],
  forest: [],
  saltLake: [],
});

const ALPINE = 5;

function addGlyph(glyphs: Glyphs, data: FirstStage, id: number) {
  const f = data.terrain.feature[id];
  if (f & FEATURE_SALT_LAKE) glyphs.saltLake.push(id);
  else if (f & FEATURE_MOUNTAINS) {
    glyphs.mountains.push(id);
    if (data.terrain.terrain[id] === ALPINE) glyphs.alpineCaps.push(id);
  } else if (f & FEATURE_HILLS) glyphs.hills.push(id);
  else if (f & FEATURE_FOREST) glyphs.forest.push(id);
}

export function buildScene(data: FirstStage, choice: LayerChoice): Scene {
  const { count, kind, pop } = data.hexes;
  const terrainView = choice.layer === "terrain";
  const { x, y, lattice } = layOut(data.hexes);
  const shallow: FillGroup = { style: "", ids: [] };
  const fills = new Map<string, number[]>();
  const cores = new Map<number, number[]>();
  const glyphs = emptyGlyphs();
  const insetGlyphs = emptyGlyphs();
  const insets: InsetHex[] = [];

  for (let id = 0; id < count; id++) {
    const k = kind[id];
    if (k === KIND_COAST_RING || k === KIND_SEA_WONDER) {
      shallow.ids.push(id);
      if (!shallow.style) shallow.style = rgbCss(hexFill(data, choice, id));
      continue;
    }
    const style = rgbCss(hexFill(data, choice, id));
    const core = terrainView && coreDrawn(pop[id]) ? coreOpacity(pop[id]) : 0;
    const glyphed = terrainView && coreOpacity(pop[id]) <= CORE.glyphCutoff;
    if (k === KIND_INSET) {
      insets.push({ id, fill: style, core });
      if (glyphed) addGlyph(insetGlyphs, data, id);
      continue;
    }
    if (k !== KIND_LAND) continue;
    let group = fills.get(style);
    if (!group) fills.set(style, (group = []));
    group.push(id);
    if (core > 0) {
      const alpha = Math.round(core * 1000) / 1000;
      let g = cores.get(alpha);
      if (!g) cores.set(alpha, (g = []));
      g.push(id);
    }
    if (glyphed) addGlyph(glyphs, data, id);
  }

  return {
    choice,
    x,
    y,
    shallow,
    landFills: [...fills].map(([style, ids]) => ({ style, ids })),
    cores: [...cores].map(([alpha, ids]) => ({ alpha, ids })),
    glyphs,
    insets,
    insetGlyphs,
    lattice,
  };
}

/** Whether lattice position (q, r) is a land or inset hex. */
export function isLandAt(scene: BaseScene, q: number, r: number): boolean {
  const { q0, r0, cols, rows, land } = scene.lattice;
  const c = q - q0;
  const w = r - r0;
  return c >= 0 && c < cols && w >= 0 && w < rows && land[w * cols + c] === 1;
}
