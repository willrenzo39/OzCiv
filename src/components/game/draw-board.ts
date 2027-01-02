// What the game draws on top of the map's own base canvas (GAME.md §8, S10): hatching on struck
// places, routes, the marks of struck and warned places, and plates. Each differs by shape or line as
// well as by colour: struck is a round mark with a cross on hatched ground, warned a triangle, a
// route out of use a broken line. Of the plan: a route is a hollow line, an investing step a square
// with a plus, and a place that loses or gains has an arrow with a stem, down or up.
import type { Look } from "../../game/look";
import type { PlanMarks } from "../../game/plan";
import { textColourOn, parseHex } from "../../lib/colour";
import type { Measure, Plate } from "../../lib/names";
import { MAP, UI } from "../../lib/tokens";
import { mapToScreen, type View } from "../../lib/view";
import type { Margin, Size } from "../map/camera";
import { hexPath } from "../map/draw";
import { drawPlate, setFont } from "../map/plate";
import type { BoardMap } from "./board-scene";
import { servedColour, STRUCK_HATCH } from "./tokens";

const TAU = Math.PI * 2;
const HATCH_GAP_PX = 6;
/** A mark's radius in CSS px, at every zoom. */
const MARK = 7.5;
const MARK_EDGE = 1.5;
/** A route's ink line, the cream case round it, and the dashes of one out of use, in CSS px. */
export const ROUTE_WIDTH = 2.2;
export const ROUTE_CASE = 2.4;
export const ROUTE_DASH = [5, 4.5];
/** The cream core of a planned route, whose edges are ink. */
export const PLANNED_CORE = 1.8;
/** An arrow up, round its middle, in CSS px. */
export const ARROW = [
  [0, -9],
  [7, -1],
  [2.8, -1],
  [2.8, 8],
  [-2.8, 8],
  [-2.8, -1],
  [-7, -1],
] as const;
/** From one mark to the next, at a place with more than one. */
const MARK_STEP = 19;

type Ctx = CanvasRenderingContext2D;
export type Frame = { view: View; size: Size; margin: Margin; dpr: number };

/** From here on, CSS px of the map element, on a canvas that has the margin round it. */
function inPixels(ctx: Ctx, { margin, dpr }: Frame) {
  ctx.setTransform(dpr, 0, 0, dpr, dpr * margin.x, dpr * margin.y);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.setLineDash([]);
}

/** Over the base canvas's fills and borders: hatched struck places, then the routes, the plan's last. */
export function drawGround(
  ctx: Ctx,
  map: BoardMap,
  look: Look,
  plan: PlanMarks,
  frame: Frame,
) {
  const { view, size } = frame;
  const at = (x: number, y: number) => mapToScreen(view, size, x, y);
  inPixels(ctx, frame);

  ctx.strokeStyle = STRUCK_HATCH;
  ctx.lineWidth = 1.25;
  look.places.forEach((place, i) => {
    if (!place.struck) return;
    const box = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity };
    ctx.save();
    ctx.beginPath();
    for (const id of map.topo.regionHexes[i]) {
      const p = at(map.plane.x[id], map.plane.y[id]);
      box.x0 = Math.min(box.x0, p.x - view.s);
      box.y0 = Math.min(box.y0, p.y - view.s);
      box.x1 = Math.max(box.x1, p.x + view.s);
      box.y1 = Math.max(box.y1, p.y + view.s);
      hexPath(ctx, p.x, p.y, view.s, 0);
    }
    ctx.clip();
    ctx.beginPath();
    const tall = box.y1 - box.y0;
    for (let x = box.x0 - tall; x < box.x1; x += HATCH_GAP_PX) {
      ctx.moveTo(x, box.y1);
      ctx.lineTo(x + tall, box.y0);
    }
    ctx.stroke();
    ctx.restore();
  });

  const lines = (routes: PlanMarks["routes"]) => {
    ctx.beginPath();
    for (const route of routes) {
      const [a, b] = [route.from, route.to].map((i) =>
        at(map.centres[i].x, map.centres[i].y),
      );
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
    }
  };
  // In use: an ink line in a cream case. Out of use: ink dashes on the same case.
  for (const inUse of [false, true]) {
    lines(look.routes.filter((route) => route.inUse === inUse));
    ctx.strokeStyle = MAP.select;
    ctx.lineWidth = ROUTE_WIDTH + ROUTE_CASE;
    ctx.stroke();
    ctx.strokeStyle = UI.ink;
    ctx.lineWidth = ROUTE_WIDTH;
    ctx.lineCap = inUse ? "round" : "butt";
    ctx.setLineDash(inUse ? [] : ROUTE_DASH);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  // In the plan: hollow, ink outside and cream inside, until End turn makes it solid.
  ctx.lineCap = "round";
  lines(plan.routes);
  ctx.strokeStyle = UI.ink;
  ctx.lineWidth = ROUTE_WIDTH + ROUTE_CASE;
  ctx.stroke();
  ctx.strokeStyle = MAP.select;
  ctx.lineWidth = PLANNED_CORE;
  ctx.stroke();
}

function struckMark(ctx: Ctx, x: number, y: number) {
  ctx.beginPath();
  ctx.arc(x, y, MARK, 0, TAU);
  ctx.fillStyle = UI.ink;
  ctx.fill();
  ctx.strokeStyle = MAP.select;
  ctx.lineWidth = MARK_EDGE;
  ctx.stroke();
  const arm = MARK * 0.42;
  ctx.beginPath();
  ctx.moveTo(x - arm, y - arm);
  ctx.lineTo(x + arm, y + arm);
  ctx.moveTo(x + arm, y - arm);
  ctx.lineTo(x - arm, y + arm);
  ctx.lineWidth = 2;
  ctx.stroke();
}

function warnedMark(ctx: Ctx, x: number, y: number) {
  ctx.beginPath();
  ctx.moveTo(x, y - MARK * 1.15);
  ctx.lineTo(x + MARK * 1.1, y + MARK * 0.8);
  ctx.lineTo(x - MARK * 1.1, y + MARK * 0.8);
  ctx.closePath();
  ctx.fillStyle = MAP.select;
  ctx.fill();
  ctx.strokeStyle = UI.ink;
  ctx.lineWidth = MARK_EDGE + 0.3;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x, y - MARK * 0.45);
  ctx.lineTo(x, y + MARK * 0.15);
  ctx.moveTo(x, y + MARK * 0.52);
  ctx.lineTo(x, y + MARK * 0.53);
  ctx.stroke();
}

function stepMark(ctx: Ctx, x: number, y: number) {
  const half = MARK - 1;
  ctx.beginPath();
  ctx.rect(x - half, y - half, 2 * half, 2 * half);
  ctx.fillStyle = MAP.select;
  ctx.fill();
  ctx.strokeStyle = UI.ink;
  ctx.lineWidth = MARK_EDGE + 0.3;
  ctx.stroke();
  const arm = MARK * 0.45;
  ctx.beginPath();
  ctx.moveTo(x - arm, y);
  ctx.lineTo(x + arm, y);
  ctx.moveTo(x, y - arm);
  ctx.lineTo(x, y + arm);
  ctx.stroke();
}

/** Up is cream edged with ink, down ink edged with cream. */
const arrowMark = (up: boolean) => (ctx: Ctx, x: number, y: number) => {
  ctx.beginPath();
  for (const [dx, dy] of ARROW) ctx.lineTo(x + dx, y + (up ? dy : -dy));
  ctx.closePath();
  ctx.fillStyle = up ? MAP.select : UI.ink;
  ctx.fill();
  ctx.strokeStyle = up ? UI.ink : MAP.select;
  ctx.lineWidth = MARK_EDGE;
  ctx.stroke();
};
const upMark = arrowMark(true);
const downMark = arrowMark(false);

/** The canvas above the outlines: the plates, then the marks, which nothing may cover. */
export function drawAbove(
  ctx: Ctx,
  map: BoardMap,
  look: Look,
  plan: PlanMarks,
  plates: { capitals: Plate[]; banners: Plate[] },
  frame: Frame,
) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  inPixels(ctx, frame);
  for (const p of plates.banners) drawPlate(ctx, p, false);
  const byName = new Map(
    map.board.places.map((p, i) => [p.name.toUpperCase(), look.places[i]]),
  );
  for (const p of plates.capitals) {
    const chip = servedColour(byName.get(p.text)!);
    drawPlate(ctx, p, true, chip, textColourOn(parseHex(chip)));
  }
  ctx.letterSpacing = "0em";
  look.places.forEach((place, i) => {
    const marks = [
      place.struck ? struckMark : place.warned && warnedMark,
      plan.steps.includes(i) && stepMark,
      plan.down.includes(i) ? downMark : plan.up.includes(i) && upMark,
    ].filter((mark) => mark !== false);
    const { x, y } = map.centres[i];
    const p = mapToScreen(frame.view, frame.size, x, y);
    // Side by side, with the place's centre in the middle.
    marks.forEach((mark, at) =>
      mark(ctx, p.x + MARK_STEP * (at - (marks.length - 1) / 2), p.y),
    );
  });
}

/** One ring round each new mark, `k` of the way out (0 to 1): drawn once as a turn begins (S13). */
export function drawRings(
  ctx: Ctx,
  map: BoardMap,
  places: readonly number[],
  k: number,
  frame: Omit<Frame, "margin">,
) {
  inPixels(ctx, { ...frame, margin: { x: 0, y: 0 } });
  ctx.globalAlpha = 1 - k;
  ctx.strokeStyle = MAP.select;
  ctx.lineWidth = 3;
  for (const i of places) {
    const { x, y } = map.centres[i];
    const p = mapToScreen(frame.view, frame.size, x, y);
    ctx.beginPath();
    ctx.arc(p.x, p.y, MARK + 26 * k, 0, TAU);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

/** Text widths on a canvas, each measured once at a reference size: letter-spacing grows with it. */
export function measureOn(ctx: Ctx): Measure {
  const widths = new Map<string, number>();
  return (text, style) => {
    const key = `${style.weight}|${style.letterSpacing}|${text}`;
    let width = widths.get(key);
    if (width === undefined) {
      setFont(ctx, style, 100);
      width = ctx.measureText(text).width;
      widths.set(key, width);
    }
    return (width * style.size) / 100;
  };
}
