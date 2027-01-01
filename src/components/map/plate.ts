// A plate on a canvas, the map's banners and city labels and the game's (DESIGN.md §3.5), and the
// display face's canvas font.
import type { Plate, TextStyle } from "../../lib/names";
import { FONTS, UI } from "../../lib/tokens";

const PLATE_EDGE = 1.5;
const POINTER_HALF = 5;

/** A canvas font for a style of the display face (DESIGN.md §2.4; ruling 7: the stack's condensed faces narrow it). */
function fontOf(style: TextStyle, size = style.size) {
  return `${style.italic ? "italic " : ""}${style.weight} ${size}px ${FONTS.display}`;
}

export function setFont(
  ctx: CanvasRenderingContext2D,
  style: TextStyle,
  size = style.size,
) {
  ctx.font = fontOf(style, size);
  ctx.letterSpacing = `${style.letterSpacing}em`;
}

/** A banner, or a city label (`strong`: the plate reversed), with its pointer and chip. */
export function drawPlate(
  ctx: CanvasRenderingContext2D,
  p: Plate,
  strong: boolean,
  chipFill: string = UI.accent,
  chipInk: string = UI.ink,
) {
  // Whole pixels for the plate, so its edges are crisp; the text moves with it.
  const dx = Math.round(p.x0) - p.x0;
  const dy = Math.round(p.y0) - p.y0;
  const x0 = p.x0 + dx;
  const y0 = p.y0 + dy;
  ctx.fillStyle = UI.ink;
  ctx.fillRect(
    x0 - PLATE_EDGE,
    y0 - PLATE_EDGE,
    p.w + 2 * PLATE_EDGE,
    p.h + 2 * PLATE_EDGE,
  );
  if (p.pointer) {
    ctx.beginPath();
    ctx.moveTo(p.pointer.x - POINTER_HALF, y0 + p.h);
    ctx.lineTo(p.pointer.x, p.pointer.y);
    ctx.lineTo(p.pointer.x + POINTER_HALF, y0 + p.h);
    ctx.fill();
  }
  ctx.fillStyle = strong ? UI.ink : UI.panel;
  ctx.fillRect(x0, y0, p.w, p.h);
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  const mid = y0 + p.h / 2 + 0.5;
  setFont(ctx, p.style);
  ctx.fillStyle = strong ? UI.panel : UI.ink;
  ctx.fillText(p.text, p.textX + dx, mid);
  if (p.chip) {
    const c = p.chip;
    ctx.fillStyle = chipFill;
    ctx.fillRect(c.x0 + dx, c.y0 + dy, c.w, c.h);
    setFont(ctx, c.style);
    ctx.fillStyle = chipInk;
    ctx.fillText(c.text, c.textX + dx, mid);
  }
}
