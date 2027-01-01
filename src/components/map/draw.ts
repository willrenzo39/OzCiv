// Drawing the base and overlay canvases (session 4.2b, ruling 3; DESIGN.md §3.2 to §3.4, §3.7,
// §6.1). Both draw in map units through one canvas transform, so a hex's corners are its centre
// plus HEX_CORNERS and line widths are CSS px divided by s.
import { HEX_CORNERS, SQRT3 } from "../../lib/hex";
import { regionBoundary, type Edge, type Topology } from "../../lib/topology";
import {
  BORDERS,
  CORE,
  GLYPHS,
  INSET_RING,
  lineWidth,
  MAP,
  TERRAIN_FEATURES,
  ZOOM,
} from "../../lib/tokens";
import type { View } from "../../lib/view";
import { zoomTier } from "../../lib/view";
import type { Margin, Size } from "./camera";
import { isLandAt, type BaseScene, type Glyphs } from "./scene";
import { KIND_INSET } from "../../lib/data";

/**
 * The seam overlap: each fill's corners sit this many CSS px further out than the true corner, so
 * neighbouring fills overlap by a hair and no sea shows through their anti-aliased edges.
 */
export const SEAM_PX = 0.5;
const SEA_DOT_PX = 1.1;
/**
 * A fill path holds at most this many hexagons (4.2d, ruling 7): one path of thousands is slow to
 * fill (Population's first step is 8,043 hexes of one colour).
 */
export const FILL_PATH_HEXES = 128;
const TAU = Math.PI * 2;

/** The map-unit box a canvas covers, grown by `pad` map units. */
type Box = { x0: number; x1: number; y0: number; y1: number };

function boxOf(view: View, width: number, height: number, pad: number): Box {
  return {
    x0: view.cx - width / 2 / view.s - pad,
    x1: view.cx + width / 2 / view.s + pad,
    y0: view.cy - height / 2 / view.s - pad,
    y1: view.cy + height / 2 / view.s + pad,
  };
}

/** Adds a hexagon of corner radius `k` × the true one (plus `extra` map units) at (x, y). */
export function hexPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  k: number,
  extra: number,
) {
  const f = k + extra * SQRT3;
  ctx.moveTo(x + HEX_CORNERS[0].x * f, y + HEX_CORNERS[0].y * f);
  for (let c = 1; c < 6; c++)
    ctx.lineTo(x + HEX_CORNERS[c].x * f, y + HEX_CORNERS[c].y * f);
  ctx.closePath();
}

/**
 * Fills hexagons of the current fill style at the given centres, in order, in paths of at most
 * FILL_PATH_HEXES hexagons each.
 */
function fillHexes(
  ctx: CanvasRenderingContext2D,
  scene: BaseScene,
  ids: readonly number[],
  inView: (id: number) => boolean,
  k: number,
  extra: number,
) {
  let n = 0;
  ctx.beginPath();
  for (const id of ids) {
    if (!inView(id)) continue;
    hexPath(ctx, scene.x[id], scene.y[id], k, extra);
    if (++n === FILL_PATH_HEXES) {
      ctx.fill();
      ctx.beginPath();
      n = 0;
    }
  }
  if (n > 0) ctx.fill();
}

function sidePath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  side: number,
) {
  const a = HEX_CORNERS[side];
  const b = HEX_CORNERS[(side + 1) % 6];
  ctx.moveTo(x + a.x, y + a.y);
  ctx.lineTo(x + b.x, y + b.y);
}

function strokeEdges(
  ctx: CanvasRenderingContext2D,
  scene: BaseScene,
  edges: readonly Edge[],
  box: Box,
  kind: readonly number[],
  colour: string,
  widthPx: number,
  s: number,
) {
  ctx.beginPath();
  let any = false;
  for (const e of edges) {
    if (kind[e.hex] === KIND_INSET) continue; // drawn with the inset hexes
    const x = scene.x[e.hex];
    const y = scene.y[e.hex];
    if (x < box.x0 || x > box.x1 || y < box.y0 || y > box.y1) continue;
    sidePath(ctx, x, y, e.side);
    any = true;
  }
  if (!any) return;
  ctx.strokeStyle = colour;
  ctx.lineWidth = widthPx / s;
  ctx.stroke();
}

function drawGlyphs(
  ctx: CanvasRenderingContext2D,
  scene: BaseScene,
  glyphs: Glyphs,
  box: Box,
  s: number,
) {
  const inView = (id: number) =>
    scene.x[id] >= box.x0 &&
    scene.x[id] <= box.x1 &&
    scene.y[id] >= box.y0 &&
    scene.y[id] <= box.y1;

  ctx.beginPath();
  for (const id of glyphs.mountains) {
    if (!inView(id)) continue;
    const x = scene.x[id];
    const y = scene.y[id];
    for (const t of GLYPHS.mountains) {
      ctx.moveTo(x + t[0], y + t[1]);
      ctx.lineTo(x + t[2], y + t[3]);
      ctx.lineTo(x + t[4], y + t[5]);
      ctx.closePath();
    }
  }
  ctx.fillStyle = TERRAIN_FEATURES.mountainsGlyph;
  ctx.fill();

  ctx.beginPath();
  const cap = GLYPHS.alpineCap;
  for (const id of glyphs.alpineCaps) {
    if (!inView(id)) continue;
    const x = scene.x[id];
    const y = scene.y[id];
    ctx.moveTo(x + cap[0], y + cap[1]);
    for (let i = 2; i < cap.length; i += 2)
      ctx.lineTo(x + cap[i], y + cap[i + 1]);
    ctx.closePath();
  }
  ctx.fillStyle = TERRAIN_FEATURES.alpineCap;
  ctx.fill();

  ctx.beginPath();
  const { baseY, mounds } = GLYPHS.hills;
  for (const id of glyphs.hills) {
    if (!inView(id)) continue;
    const x = scene.x[id];
    const y = scene.y[id];
    for (const [mx, rx, ry] of mounds) {
      ctx.moveTo(x + mx - rx, y + baseY);
      ctx.ellipse(x + mx, y + baseY, rx, ry, 0, Math.PI, TAU);
      ctx.closePath();
    }
  }
  ctx.fillStyle = TERRAIN_FEATURES.hillsGlyph;
  ctx.fill();

  ctx.beginPath();
  const { width: fw, height: fh, bases } = GLYPHS.forest;
  for (const id of glyphs.forest) {
    if (!inView(id)) continue;
    const x = scene.x[id];
    const y = scene.y[id];
    for (const [bx, by] of bases) {
      ctx.moveTo(x + bx - fw / 2, y + by);
      ctx.lineTo(x + bx + fw / 2, y + by);
      ctx.lineTo(x + bx, y + by - fh);
      ctx.closePath();
    }
  }
  ctx.fillStyle = TERRAIN_FEATURES.forestGlyph;
  ctx.fill();

  ctx.beginPath();
  for (const id of glyphs.saltLake) {
    if (!inView(id)) continue;
    const x = scene.x[id];
    const y = scene.y[id];
    for (const [dx, dy, len] of GLYPHS.saltLake.dashes) {
      ctx.moveTo(x + dx, y + dy);
      ctx.lineTo(x + dx + len, y + dy);
    }
  }
  ctx.strokeStyle = TERRAIN_FEATURES.saltLakeGlyph;
  ctx.lineWidth =
    Math.max(GLYPHS.saltLake.minWidth, GLYPHS.saltLake.width * s) / s;
  ctx.stroke();
}

export type BaseFrame = {
  view: View;
  size: Size;
  margin: Margin;
  dpr: number;
};

/**
 * Draws the base canvas for `frame.view`: the map element plus the margin round it, in DESIGN.md
 * §3.2's order as far as this session goes. The canvas's own CSS size is (W + 2mx) by (H + 2my).
 */
export function drawBase(
  ctx: CanvasRenderingContext2D,
  scene: BaseScene,
  topo: Topology,
  kind: readonly number[],
  frame: BaseFrame,
) {
  const { view, size, margin, dpr } = frame;
  const { s } = view;
  const width = size.width + 2 * margin.x;
  const height = size.height + 2 * margin.y;

  // Sea.
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.globalAlpha = 1;
  ctx.setLineDash([]);
  ctx.fillStyle = MAP.sea;
  ctx.fillRect(0, 0, width, height);

  // From here on, map units.
  ctx.setTransform(
    dpr * s,
    0,
    0,
    dpr * s,
    dpr * (width / 2 - view.cx * s),
    dpr * (height / 2 - view.cy * s),
  );
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  const box = boxOf(view, width, height, 1);
  const inView = (id: number) =>
    scene.x[id] >= box.x0 &&
    scene.x[id] <= box.x1 &&
    scene.y[id] >= box.y0 &&
    scene.y[id] <= box.y1;
  const seam = SEAM_PX / s;

  // Sea dots, at every lattice position that is not a land or inset hex.
  if (s >= ZOOM.seaDotsFrom) {
    const rad = SEA_DOT_PX / s;
    const rowH = SQRT3 / 2;
    ctx.beginPath();
    for (
      let r = Math.floor(box.y0 / rowH);
      r <= Math.ceil(box.y1 / rowH);
      r++
    ) {
      const y = r * rowH;
      for (
        let q = Math.floor(box.x0 - r / 2);
        q <= Math.ceil(box.x1 - r / 2);
        q++
      ) {
        if (isLandAt(scene, q, r)) continue;
        const x = q + r / 2;
        ctx.moveTo(x + rad, y);
        ctx.arc(x, y, rad, 0, TAU);
      }
    }
    ctx.fillStyle = MAP.seaDot;
    ctx.fill();
  }

  // Coast-ring and sea-wonder cells.
  ctx.fillStyle = scene.shallow.style || MAP.shallow;
  fillHexes(ctx, scene, scene.shallow.ids, inView, 1, seam);

  // Land fills, colour by colour.
  for (const group of scene.landFills) {
    ctx.fillStyle = group.style;
    fillHexes(ctx, scene, group.ids, inView, 1, seam);
  }

  // Settlement cores (terrain view only: the scene has none otherwise).
  const coreK = zoomTier(s) === "national" ? CORE.widthNational : CORE.width;
  ctx.fillStyle = MAP.lights;
  for (const group of scene.cores) {
    ctx.globalAlpha = group.alpha;
    fillHexes(ctx, scene, group.ids, inView, coreK, 0);
  }
  ctx.globalAlpha = 1;

  // Terrain glyphs.
  if (s >= ZOOM.glyphsFrom) drawGlyphs(ctx, scene, scene.glyphs, box, s);

  // Borders: territory, coast edges, coastline, state.
  const { edges } = topo;
  if (s >= ZOOM.territoryBordersFrom)
    strokeEdges(
      ctx,
      scene,
      edges.territory,
      box,
      kind,
      BORDERS.territory.colour,
      lineWidth(BORDERS.territory.width, s),
      s,
    );
  strokeEdges(
    ctx,
    scene,
    edges.coastEdge,
    box,
    kind,
    BORDERS.coastEdge.colour,
    lineWidth(BORDERS.coastEdge.width, s),
    s,
  );
  strokeEdges(
    ctx,
    scene,
    edges.coastline,
    box,
    kind,
    BORDERS.coastline.colour,
    lineWidth(BORDERS.coastline.width, s),
    s,
  );
  strokeEdges(
    ctx,
    scene,
    edges.state,
    box,
    kind,
    BORDERS.state.colour,
    lineWidth(BORDERS.state.width, s),
    s,
  );

  // Inset hexes with their rings (DESIGN.md §6.1).
  const ring = Math.max(INSET_RING.radius * s, INSET_RING.minRadius) / s;
  const small = s < ZOOM.stateFrom;
  for (const inset of scene.insets) {
    const x = scene.x[inset.id];
    const y = scene.y[inset.id];
    if (
      x < box.x0 - ring ||
      x > box.x1 + ring ||
      y < box.y0 - ring ||
      y > box.y1 + ring
    )
      continue;
    ctx.beginPath();
    hexPath(ctx, x, y, 1, seam);
    ctx.fillStyle = inset.fill;
    ctx.fill();
    if (inset.core > 0) {
      ctx.beginPath();
      hexPath(ctx, x, y, coreK, 0);
      ctx.globalAlpha = inset.core;
      ctx.fillStyle = MAP.lights;
      ctx.fill();
      ctx.globalAlpha = 1;
    }
  }
  if (s >= ZOOM.glyphsFrom) drawGlyphs(ctx, scene, scene.insetGlyphs, box, s);
  for (const inset of scene.insets) {
    const x = scene.x[inset.id];
    const y = scene.y[inset.id];
    if (
      x < box.x0 - ring ||
      x > box.x1 + ring ||
      y < box.y0 - ring ||
      y > box.y1 + ring
    )
      continue;
    ctx.beginPath();
    for (let side = 0; side < 6; side++) sidePath(ctx, x, y, side);
    ctx.strokeStyle = BORDERS.coastline.colour;
    ctx.lineWidth = lineWidth(BORDERS.coastline.width, s) / s;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(x, y, ring, 0, TAU);
    ctx.strokeStyle = MAP.frame;
    ctx.lineWidth =
      (small ? INSET_RING.lineWidthSmall : INSET_RING.lineWidth) / s;
    ctx.setLineDash(
      (small ? INSET_RING.dashSmall : INSET_RING.dash).map((d) => d / s),
    );
    ctx.lineCap = "butt";
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.lineCap = "round";
  }
}

export type OverlayFrame = {
  view: View;
  size: Size;
  dpr: number;
  /** Region indexes, or −1. */
  hover: number;
  selected: number;
  /** B, the second region of a comparison (PHASES 5.1e), or −1. */
  compare: number;
};

export function boundaryPath(
  ctx: CanvasRenderingContext2D,
  scene: BaseScene,
  topo: Topology,
  region: number,
) {
  ctx.beginPath();
  for (const e of regionBoundary(topo, region))
    sidePath(ctx, scene.x[e.hex], scene.y[e.hex], e.side);
}

/** Draws the hover and selection outlines round their regions' boundaries (DESIGN.md §3.4). */
export function drawOverlay(
  ctx: CanvasRenderingContext2D,
  scene: BaseScene,
  topo: Topology,
  frame: OverlayFrame,
) {
  const { view, size, dpr, hover, selected, compare } = frame;
  const { s } = view;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  if (hover < 0 && selected < 0 && compare < 0) return;
  ctx.setTransform(
    dpr * s,
    0,
    0,
    dpr * s,
    dpr * (size.width / 2 - view.cx * s),
    dpr * (size.height / 2 - view.cy * s),
  );
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  // 5.1e, ruling 5: B's outline is the selection's in `pip` over the same case. It is drawn first,
  // so where the two territories meet A's cream outline lies on top.
  if (compare >= 0) {
    boundaryPath(ctx, scene, topo, compare);
    ctx.strokeStyle = BORDERS.selectCase.colour;
    ctx.lineWidth = lineWidth(BORDERS.selectCase.width, s) / s;
    ctx.stroke();
    ctx.strokeStyle = BORDERS.compare.colour;
    ctx.lineWidth = lineWidth(BORDERS.compare.width, s) / s;
    ctx.stroke();
  }
  if (selected >= 0) {
    boundaryPath(ctx, scene, topo, selected);
    ctx.strokeStyle = BORDERS.selectCase.colour;
    ctx.lineWidth = lineWidth(BORDERS.selectCase.width, s) / s;
    ctx.stroke();
    ctx.strokeStyle = BORDERS.select.colour;
    ctx.lineWidth = lineWidth(BORDERS.select.width, s) / s;
    ctx.stroke();
  }
  if (hover >= 0 && hover !== selected && hover !== compare) {
    boundaryPath(ctx, scene, topo, hover);
    // "At half the selection width": half the selection's outer (case) width. See HANDOFF.md.
    ctx.strokeStyle = BORDERS.select.colour;
    ctx.lineWidth = lineWidth(BORDERS.selectCase.width, s) / 2 / s;
    ctx.stroke();
  }
}
