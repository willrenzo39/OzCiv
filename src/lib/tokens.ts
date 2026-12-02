// DESIGN.md's tokens that the canvas uses, under DESIGN.md's names (PHASES 4.2, shared ruling 7).
// Colours are CSS strings; colour.ts parses the hex ones for mixing. The HTML controls take theirs
// from CSS variables in src/app/globals.css (session 4.2b), not from here.

/** DESIGN.md §2.1, map colours. */
export const MAP = {
  sea: "#0f3d4a",
  shallow: "#1a5665",
  seaDot: "rgba(245,238,221,.11)",
  coast: "#082a33",
  territory: "rgba(28,26,23,.36)",
  state: "#1c1a17",
  select: "#fffaf0",
  selectCase: "#1c1a17",
  frame: "rgba(245,238,221,.85)",
  seaInk: "#f5eedd",
  seaInkSoft: "#a9c5c4",
  lights: "#fff4d8",
  neutral: "#d9cfb6",
  nodata: "#c9bfa6",
} as const;

/** DESIGN.md §2.1, terrain class fills, indexed by the `terrain` value of terrain.v1.json. */
export const TERRAIN_CLASSES = [
  { name: "Desert", fill: "#cf5a33", forest: "#8a6a2c" },
  { name: "Grassland", fill: "#e2ab45", forest: "#94822f" },
  { name: "Tropical", fill: "#86a548", forest: "#2f6b3c" },
  { name: "Subtropical", fill: "#a8b85a", forest: "#3b7440" },
  { name: "Temperate", fill: "#5f9a6b", forest: "#2c6650" },
  { name: "Alpine", fill: "#f4eedd", forest: "#b9cbb4" },
] as const;

/** DESIGN.md §2.1, terrain features: fills, shades and glyph colours. */
export const TERRAIN_FEATURES = {
  saltLake: "#f6efdf",
  saltLakeGlyph: "#c9a98a",
  forestGlyph: "#173d2c",
  hillsGlyph: "rgba(28,26,23,.5)",
  mountainsGlyph: "#1c1a17",
  alpineCap: "#fffaf0",
  /** Mixed towards black by this share. */
  hillsShade: 0.06,
  mountainsShade: 0.15,
  /** The grain adds (u − 0.5) × this to the shade. */
  grain: 0.045,
} as const;

/** DESIGN.md §2.2, the ten-step ramps, step 1 first. */
export const RAMPS = {
  gold: [
    "#f1e4c0",
    "#ecd3a3",
    "#e7c385",
    "#e2b266",
    "#dca142",
    "#cc8c26",
    "#b3731d",
    "#9a5c15",
    "#82450d",
    "#6a2f06",
  ],
  food: [
    "#eaedc4",
    "#d3dea9",
    "#bcd08d",
    "#a5c172",
    "#8fb255",
    "#78a041",
    "#618938",
    "#4b732f",
    "#355e26",
    "#1f4a1e",
  ],
  production: [
    "#f4e0cf",
    "#efc3ad",
    "#e8a68b",
    "#df8969",
    "#d56a46",
    "#c1522e",
    "#a44125",
    "#89311b",
    "#6e2212",
    "#55130a",
  ],
  science: [
    "#e3ecee",
    "#c2d7e2",
    "#a1c2d5",
    "#7faec8",
    "#5d99bc",
    "#4383a9",
    "#356c92",
    "#26567b",
    "#194165",
    "#0c2c4f",
  ],
  housing: [
    "#f1e2e6",
    "#e6c2d1",
    "#d9a2bd",
    "#cc83a9",
    "#bd6395",
    "#a74a82",
    "#8c3b70",
    "#712c5e",
    "#581d4d",
    "#400f3c",
  ],
  population: [
    "#efe8d5",
    "#d8d1bd",
    "#c1baa6",
    "#aba390",
    "#958e7a",
    "#7d7664",
    "#625d4f",
    "#4a453c",
    "#322f29",
    "#1c1a17",
  ],
  cyclones: [
    "#e8e6f1",
    "#cdcae6",
    "#b3afdb",
    "#9a94d0",
    "#8279c3",
    "#6d62b1",
    "#594f9a",
    "#463c83",
    "#342a6d",
    "#231857",
  ],
  blackSummer: [
    "#f5e6c9",
    "#f2cda8",
    "#eeb487",
    "#e99b66",
    "#e28140",
    "#cc6825",
    "#a9501c",
    "#873914",
    "#66230d",
    "#470e06",
  ],
  declared: [
    "#f4e1dc",
    "#edbfb7",
    "#e49e93",
    "#d97b70",
    "#cc574d",
    "#b63c36",
    "#9a2f2c",
    "#7e2223",
    "#63161a",
    "#4a0a11",
  ],
} as const;
export type RampName = keyof typeof RAMPS;

/** DESIGN.md §2.3, interface colours, for what the canvas draws on a plate (banners, city labels, markers). */
export const UI = {
  panel: "#f5eedd",
  ink: "#1c1a17",
  muted: "#6b6355",
  rule: "#d6ccb4",
  track: "#e6dcc4",
  pip: "#cf5a33",
  seal: "#cf5a33",
  sealInk: "#fff7e6",
  accent: "#e2ab45",
  accentInk: "#b3401f",
  good: "#2c6650",
  chrome: "#0b2f39",
  chromeInk: "#f5eedd",
  chromeRule: "rgba(245,238,221,.28)",
  active: "rgba(226,171,69,.17)",
  hover: "rgba(245,238,221,.07)",
  field: "rgba(245,238,221,.08)",
} as const;

/** The two text colours on a fill (DESIGN.md §2.2): `ink` above the luminance threshold, else this. */
export const INK = UI.ink;
export const TEXT_LIGHT = "#fff7e6";
export const TEXT_LUMINANCE_THRESHOLD = 0.19;

/** DESIGN.md §3.1 zoom tiers, by drawn hex width `s` in CSS pixels. */
export const ZOOM = {
  stateFrom: 14,
  cityFrom: 44,
  maxS: 90,
  seaDotsFrom: 16,
  glyphsFrom: 20,
  territoryBordersFrom: 3.5,
} as const;

/** DESIGN.md §3.3, the settlement core. */
export const CORE = {
  /** Width as a share of the hex; `widthNational` at the national tier. */
  width: 0.7,
  widthNational: 0.86,
  maxOpacity: 0.88,
  minDrawn: 0.04,
  /** No terrain glyph where the core's opacity is above this; above it a name is written on the core. */
  glyphCutoff: 0.37,
} as const;

/** A line width of DESIGN.md §3.4: `k × s`, held between `min` and `max` CSS pixels. */
export type LineWidth = {
  readonly k: number;
  readonly min: number;
  readonly max: number;
};

/** DESIGN.md §3.4, borders. */
export const BORDERS = {
  territory: { colour: MAP.territory, width: { k: 0.035, min: 0.5, max: 1.3 } },
  state: { colour: MAP.state, width: { k: 0.08, min: 1.1, max: 2.6 } },
  coastline: { colour: MAP.coast, width: { k: 0.05, min: 0.8, max: 2 } },
  coastEdge: { colour: MAP.sea, width: { k: 0.16, min: 1.5, max: 6 } },
  selectCase: { colour: MAP.selectCase, width: { k: 0.16, min: 4, max: 8 } },
  select: { colour: MAP.select, width: { k: 0.085, min: 2, max: 4.2 } },
  /** PHASES 5.1e, ruling 5: B's outline is the selection's with `pip` in place of `select`. */
  compare: { colour: UI.pip, width: { k: 0.085, min: 2, max: 4.2 } },
} as const;

/** The CSS-pixel width of a line at hex width `s`. Hover is `select` at half the selection width. */
export function lineWidth(w: LineWidth, s: number): number {
  return Math.min(w.max, Math.max(w.min, w.k * s));
}

/** DESIGN.md §3.7, glyph shapes in hex widths from the hex's centre, x to the right and y down. */
export const GLYPHS = {
  mountains: [
    [-0.27, 0.17, -0.06, -0.2, 0.13, 0.17],
    [0.04, 0.17, 0.18, -0.07, 0.31, 0.17],
  ],
  alpineCap: [-0.06, -0.2, -0.135, -0.07, -0.06, -0.1, 0.005, -0.07],
  /** Half-ellipses standing on y = baseY: centre x, radius across, radius up. */
  hills: {
    baseY: 0.17,
    mounds: [
      [-0.1, 0.2, 0.2],
      [0.15, 0.16, 0.13],
    ],
  },
  /** Triangles: middle of base x, y; width and height. */
  forest: {
    width: 0.2,
    height: 0.24,
    bases: [
      [-0.19, 0.15],
      [0.17, 0.15],
      [-0.01, -0.03],
    ],
  },
  /** Level dashes: start x, y, length; line width 0.03 × s, at least 1 px. */
  saltLake: {
    width: 0.03,
    minWidth: 1,
    dashes: [
      [-0.2, -0.12, 0.2],
      [0.06, -0.02, 0.2],
      [-0.14, 0.1, 0.24],
    ],
  },
} as const;

/** DESIGN.md §2.4, the type stacks, and §2.4's map text sizes in CSS pixels. */
export const FONTS = {
  display:
    'Bahnschrift, "Avenir Next Condensed", "DIN Condensed", "Roboto Condensed", sans-serif-condensed, "Arial Narrow", sans-serif',
  text: 'Bahnschrift, "Avenir Next", "Segoe UI", Roboto, system-ui, sans-serif',
} as const;

export const MAP_TYPE = {
  cityLabel: { size: 13, sizeNational: 11.5, weight: 700, letterSpacing: 0.08 },
  banner: { size: 10.5, sizeNational: 9.5, weight: 600, letterSpacing: 0.08 },
  /** 0.152 × s, held between 8.5 and 11.5 px; lines 1.08 apart. */
  hexName: {
    k: 0.152,
    min: 8.5,
    max: 11.5,
    lineHeight: 1.08,
    weight: 600,
    letterSpacing: 0.02,
    maxLines: 3,
    maxWidth: 0.84,
  },
  insetName: { size: 11.5, sizeSmall: 9.5, weight: 600, letterSpacing: 0.08 },
  islandNote: { size: 10.5, weight: 400 },
} as const;

/** DESIGN.md §2.6 and §6.1, markers and the inset ring. */
export const MARKER = {
  diameter: 15,
  maxShare: 0.3,
  iconShare: 0.7,
  gap: 2,
  rowBelow: 0.27,
  maxShown: 3,
} as const;
export const INSET_RING = {
  radius: 1.75,
  minRadius: 9,
  dash: [5, 4],
  lineWidth: 1.4,
  dashSmall: [2.5, 2.5],
  lineWidthSmall: 1,
} as const;

/** DESIGN.md §2.7, motion in milliseconds. Every duration is 0 under prefers-reduced-motion. */
export const MOTION = {
  ease: "cubic-bezier(0.2, 0.8, 0.2, 1)",
  /** Also the pan that keeps a selection in view (5.1b; §7, shared ruling 4). */
  sheet: 240,
  layer: 180,
  zoomStep: 200,
  fly: 600,
  settle: 120,
} as const;
