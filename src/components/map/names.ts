// The names canvas (session 4.2c, ruling 3): names and markers on a third canvas above the overlay,
// so the selection outline sits under them (DESIGN.md §3.2). It is the base canvas's size and is
// redrawn with it; placing is worked out again at each redraw. Order: names inside hexes (on the
// Badges layer, badge icons in their place: session 4.2d, ruling 3), markers, island names and
// inset labels, banners, city labels.
import type { FirstStage } from "../../lib/data";
import {
  ICON_GRID,
  ICON_STROKE,
  ICONS,
  SOLID_ICONS,
  type IconName,
} from "../../lib/icons";
import { hexCentre } from "../../lib/hex";
import type { LayerChoice } from "../../lib/layers";
import { mapToScreen } from "../../lib/view";
import {
  buildMarkers,
  markersInView,
  type HexMarkers,
} from "../../lib/markers";
import {
  buildNameIndex,
  fixedTexts,
  hexNameColour,
  hexNameLines,
  hexNameStyle,
  layoutNames,
  type Measure,
  type NameIndex,
  type SeaLine,
  type TextStyle,
} from "../../lib/names";
import { MAP, MARKER, UI, ZOOM } from "../../lib/tokens";
import type { View } from "../../lib/view";
import type { Margin, Size } from "./camera";
import { drawPlate, setFont } from "./plate";

const REF_SIZE = 100;
const TAU = Math.PI * 2;
/** A badge icon on its seat hex is this share of s across (4.2d, ruling 3). */
const BADGE_ICON_SHARE = 0.5;

export type NamesFrame = {
  view: View;
  size: Size;
  margin: Margin;
  dpr: number;
};

export class NamesLayer {
  private readonly index: NameIndex;
  private readonly markers: HexMarkers[];
  private readonly marked: Set<number>;
  private readonly colours = new Map<number, string>();
  private readonly widths = new Map<string, number>();
  private readonly icons = new Map<IconName, Path2D>();
  private readonly measure: Measure;
  /** Each region's seat hex and the icon its badge (or Renewable Powerhouse) carries. */
  private readonly badgeIcons: { seat: number; icon: IconName }[];
  private readonly seats: ReadonlySet<number>;

  constructor(
    private readonly ctx: CanvasRenderingContext2D,
    private readonly data: FirstStage,
    private choice: LayerChoice,
  ) {
    this.index = buildNameIndex(data);
    this.markers = buildMarkers(data.points);
    this.marked = new Set(this.markers.map((m) => m.hex));
    const iconOf = new Map<string, IconName>();
    for (const b of [...data.badges.badges, ...data.badges.fallbacks]) {
      iconOf.set(b.id, b.icon as IconName);
      if (b.variant) iconOf.set(b.variant.id, b.variant.icon as IconName);
    }
    this.badgeIcons = data.regions.regions.flatMap((r) => {
      const icon = iconOf.get(r.badge.variant ?? r.badge.id);
      return icon ? [{ seat: r.seatHex, icon }] : [];
    });
    this.seats = new Set(this.badgeIcons.map((b) => b.seat));
    // Widths are measured once per string at a reference size and scaled: letter-spacing is in
    // em, so a width grows with the size.
    this.measure = (text, style) => {
      const key = `${style.weight}|${style.italic ? 1 : 0}|${style.letterSpacing}|${text}`;
      let w = this.widths.get(key);
      if (w === undefined) {
        this.setFont(style, REF_SIZE);
        w = this.ctx.measureText(text).width;
        this.widths.set(key, w);
      }
      return (w * style.size) / REF_SIZE;
    };
    this.warm();
  }

  /**
   * Shapes every fixed-size string once at its own size, at load. On the slowed phone run the
   * first drawing of a string cost about 10 ms more than later ones (the inset labels' first
   * appearance mid-gesture pushed a forced redraw past 50 ms); a measured string is shaped already.
   * 5.1d, ruling 9: also the names inside hexes, wrapped at the city tier's first s and at 62
   * through `measure` (which fills the width cache) and each line measured once at the city tier's
   * size, so a search result's fly does not shape them mid-flight.
   */
  private warm() {
    const { ctx } = this;
    for (const [text, style] of fixedTexts(this.index)) {
      this.setFont(style);
      ctx.measureText(text);
    }
    const lines = hexNameLines(this.index, this.measure);
    this.setFont(hexNameStyle(ZOOM.cityFrom));
    for (const line of lines) ctx.measureText(line);
  }

  /** Another layer: names inside hexes and "+n" take their colour from its fills. */
  setChoice(choice: LayerChoice) {
    this.choice = choice;
    this.colours.clear();
  }

  private setFont(style: TextStyle, size = style.size) {
    setFont(this.ctx, style, size);
  }

  private colourOf(id: number) {
    let c = this.colours.get(id);
    if (c === undefined) {
      c = hexNameColour(this.data, this.choice, id);
      this.colours.set(id, c);
    }
    return c;
  }

  private icon(name: IconName) {
    let p = this.icons.get(name);
    if (!p) this.icons.set(name, (p = new Path2D(ICONS[name])));
    return p;
  }

  /** Clears the canvas and draws everything for `frame.view`. */
  draw(frame: NamesFrame) {
    const { ctx } = this;
    const { view, size, margin, dpr } = frame;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    // From here on, CSS px of the map element.
    ctx.setTransform(dpr, 0, 0, dpr, dpr * margin.x, dpr * margin.y);
    ctx.globalAlpha = 1;
    ctx.setLineDash([]);

    const area = {
      x0: -margin.x - view.s,
      y0: -margin.y - view.s,
      x1: size.width + margin.x + view.s,
      y1: size.height + margin.y + view.s,
    };
    const layout = layoutNames(
      this.index,
      view,
      size,
      margin,
      this.measure,
      this.marked,
    );
    // On the Badges layer, from s = 14, a seat hex's badge icon takes the place of its name and
    // its markers (4.2d, ruling 3).
    const badgeIcons =
      this.choice.layer === "badges" && view.s >= ZOOM.stateFrom;
    const markers = markersInView(
      this.markers,
      this.data.hexes,
      view,
      size,
      area,
    ).filter((m) => !badgeIcons || !this.seats.has(m.hex));

    // Names inside hexes, or badge icons.
    if (badgeIcons) this.drawBadgeIcons(view, size, area);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (const n of badgeIcons ? [] : layout.hexNames) {
      this.setFont(n.style);
      ctx.fillStyle = this.colourOf(n.seat);
      n.lines.forEach((line, k) =>
        ctx.fillText(line, n.x, n.y + k * n.lineHeight),
      );
    }

    // Markers, and "+n" after the third.
    ctx.lineWidth = 1;
    ctx.strokeStyle = UI.ink;
    for (const m of markers) {
      const k = (MARKER.iconShare * m.d) / ICON_GRID;
      for (const r of m.row) {
        ctx.beginPath();
        ctx.arc(r.x, r.y, m.d / 2, 0, TAU);
        ctx.fillStyle = r.reversed ? UI.ink : UI.panel;
        ctx.fill();
        ctx.stroke();
        const ink = r.reversed ? UI.panel : UI.ink;
        ctx.save();
        ctx.translate(r.x - (ICON_GRID / 2) * k, r.y - (ICON_GRID / 2) * k);
        ctx.scale(k, k);
        if (SOLID_ICONS.has(r.icon)) {
          ctx.fillStyle = ink;
          ctx.fill(this.icon(r.icon));
        } else {
          ctx.strokeStyle = ink;
          ctx.lineWidth = ICON_STROKE;
          ctx.lineCap = "round";
          ctx.lineJoin = "round";
          ctx.stroke(this.icon(r.icon));
        }
        ctx.restore();
      }
      if (m.more) {
        this.setFont({ size: m.more.size, weight: 600, letterSpacing: 0 });
        ctx.textAlign = "left";
        ctx.textBaseline = "middle";
        ctx.fillStyle = this.colourOf(m.hex);
        ctx.fillText(m.more.text, m.more.x, m.more.y);
      }
    }

    // Island names and inset labels.
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    const sea = (line: SeaLine) => {
      this.setFont(line.style);
      ctx.fillStyle = line.soft ? MAP.seaInkSoft : MAP.seaInk;
      ctx.fillText(line.text, line.x, line.y);
    };
    layout.islands.forEach(sea);
    layout.insets.forEach(sea);

    // Banners, then city labels.
    for (const p of layout.placed.banners) drawPlate(ctx, p, false);
    for (const p of layout.placed.cityLabels) drawPlate(ctx, p, true);
    ctx.letterSpacing = "0em";
  }

  /** Each seat hex's badge icon, centred on the hex, 0.5 × s across, in 4.2a's text colour on its fill. */
  private drawBadgeIcons(
    view: View,
    size: Size,
    area: { x0: number; y0: number; x1: number; y1: number },
  ) {
    const { ctx } = this;
    const { hexes } = this.data;
    const across = BADGE_ICON_SHARE * view.s;
    const k = across / ICON_GRID;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    for (const b of this.badgeIcons) {
      const c = hexCentre(hexes.q[b.seat], hexes.r[b.seat]);
      const at = mapToScreen(view, size, c.x, c.y);
      if (at.x < area.x0 || at.x > area.x1 || at.y < area.y0 || at.y > area.y1)
        continue;
      const colour = this.colourOf(b.seat);
      ctx.save();
      ctx.translate(at.x - across / 2, at.y - across / 2);
      ctx.scale(k, k);
      if (SOLID_ICONS.has(b.icon)) {
        ctx.fillStyle = colour;
        ctx.fill(this.icon(b.icon));
      } else {
        ctx.strokeStyle = colour;
        ctx.lineWidth = ICON_STROKE;
        ctx.stroke(this.icon(b.icon));
      }
      ctx.restore();
    }
  }
}
