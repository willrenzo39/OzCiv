// Names on the map (PHASES 4.2c, rulings 1 to 5; DESIGN.md §2.4, §3.1, §3.5, §6.1): who can be
// named, which names are drawn at each zoom tier, and where. Pure: text widths come from a
// `Measure` the caller gives (the canvas's measureText on the site, a made-up one in tests).
// Positions are CSS px of the map element; anything drawn on the sea or in a hex is placed even
// when it falls in the names canvas's margin, but city labels and banners are placed against the
// map element's own edges.
import type { Inset, FirstStage } from "./data";
import { mix, parseHex, textColourOn } from "./colour";
import { coreOpacity, hexFill } from "./fills";
import { hexCentre } from "./hex";
import { regionHexes } from "./topology";
import type { LayerChoice } from "./layers";
import { CORE, INSET_RING, MAP, MAP_TYPE, ZOOM } from "./tokens";
import {
  mapToScreen,
  REGION_MAX_S,
  zoomTier,
  type View,
  type ZoomTier,
} from "./view";

export type TextStyle = {
  size: number;
  weight: number;
  /** In em. */
  letterSpacing: number;
  italic?: boolean;
};

/** The width in CSS px of `text` set in `style` (the display face). */
export type Measure = (text: string, style: TextStyle) => number;

/** A rectangle in CSS px: left, top, right, bottom. */
export type Box = [number, number, number, number];

export type CityName = {
  shortName: string;
  /** Map units: the middle of the box round the city's hex centres, and the y of its top row. */
  x: number;
  top: number;
  population: number;
  /** "×2.6" on an enlarged city, else null. */
  chip: string | null;
};

export type RegionName = {
  region: number;
  name: string;
  seat: number;
  /** The seat hex's centre in map units. */
  x: number;
  y: number;
  population: number;
  hexCount: number;
};

export type IslandName = {
  name: string;
  /** Map units: the middle of the box round its hex centres, and the y of its lowest row. */
  x: number;
  bottom: number;
};

export type InsetName = Inset & { x: number; y: number };

export type NameIndex = {
  /** Most populous first. */
  cities: CityName[];
  /** Region indexes of the cities' regions. */
  cityRegions: ReadonlySet<number>;
  /** The regions in no city and not inset, most populous first: the national and state banners. */
  others: RegionName[];
  /** Regions not inset, of one or two hexes: named inside the seat hex at the city tier. */
  inHex: RegionName[];
  /** Regions not inset, of three or more hexes, most populous first: the city tier's banners. */
  cityTierBanners: RegionName[];
  islands: IslandName[];
  insets: InsetName[];
};

/** Worked out once, after loading. */
export function buildNameIndex(data: FirstStage): NameIndex {
  const { hexes, map } = data;
  const regions = data.regions.regions;
  const byCode = new Map(regions.map((r, i) => [r.code, i]));

  const hexesOf = regionHexes(data);

  const cityRegions = new Set<number>();
  const cities: CityName[] = map.cities.map((c) => {
    let minX = Infinity;
    let maxX = -Infinity;
    let top = Infinity;
    for (const code of c.regions) {
      const ri = byCode.get(code);
      if (ri === undefined) continue;
      cityRegions.add(ri);
      for (const id of hexesOf[ri]) {
        const p = hexCentre(hexes.q[id], hexes.r[id]);
        minX = Math.min(minX, p.x);
        maxX = Math.max(maxX, p.x);
        top = Math.min(top, p.y);
      }
    }
    return {
      shortName: c.shortName,
      x: (minX + maxX) / 2,
      top,
      population: c.population,
      chip: c.enlarged ? `×${c.factor.toFixed(1)}` : null,
    };
  });
  cities.sort((a, b) => b.population - a.population);

  const named: RegionName[] = regions.map((r, i) => {
    const p = hexCentre(hexes.q[r.seatHex], hexes.r[r.seatHex]);
    return {
      region: i,
      name: r.name,
      seat: r.seatHex,
      x: p.x,
      y: p.y,
      population: Number(r.metrics.population ?? 0),
      hexCount: r.hexCount,
    };
  });
  const byPopulation = (a: RegionName, b: RegionName) =>
    b.population - a.population || a.region - b.region;
  const notInset = named.filter((n) => !regions[n.region].inset);
  const others = notInset
    .filter((n) => !cityRegions.has(n.region))
    .sort(byPopulation);
  const inHex = notInset.filter((n) => n.hexCount <= 2);
  const cityTierBanners = notInset
    .filter((n) => n.hexCount > 2)
    .sort(byPopulation);

  const islands: IslandName[] = [];
  map.landmasses.forEach((name, lm) => {
    if (name === "Mainland" || name === "Tasmania") return;
    let minX = Infinity;
    let maxX = -Infinity;
    let bottom = -Infinity;
    for (let id = 0; id < hexes.count; id++) {
      if (hexes.landmass[id] !== lm) continue;
      const p = hexCentre(hexes.q[id], hexes.r[id]);
      minX = Math.min(minX, p.x);
      maxX = Math.max(maxX, p.x);
      bottom = Math.max(bottom, p.y);
    }
    if (bottom > -Infinity)
      islands.push({ name, x: (minX + maxX) / 2, bottom });
  });

  const insets: InsetName[] = map.insets.map((inset) => {
    const p = hexCentre(hexes.q[inset.hex], hexes.r[inset.hex]);
    return { ...inset, x: p.x, y: p.y };
  });

  return {
    cities,
    cityRegions,
    others,
    inHex,
    cityTierBanners,
    islands,
    insets,
  };
}

// ---- plates: banners and city labels ----

const PLATE_PAD = 6;
const PLATE_EXTRA_H = 8;
const BOX_PAD = 3;
const POINTER_H = 6;
const CHIP_GAP = 5;
const CHIP_INSET_Y = 2;
const CHIP_INSET_RIGHT = 3;
const CHIP_TEXT_PAD = 3.5;
const CITY_EDGE = 6;
const BANNER_EDGE = 4;
const BANNER_GAP = { national: 16, state: 4, city: 4 } as const;
const BANNER_CAP = { national: 22, state: 90, city: Infinity } as const;
const CHIP_LETTER_SPACING = 0.02;

export type Chip = {
  text: string;
  style: TextStyle;
  /** The chip's rectangle and where its text starts. */
  x0: number;
  y0: number;
  w: number;
  h: number;
  textX: number;
};

export type Plate = {
  kind: "city" | "banner";
  /** The region index of a banner; −1 for a city label. */
  region: number;
  text: string;
  style: TextStyle;
  /** The plate's rectangle (its 1.5 px edge is drawn outside it). */
  x0: number;
  y0: number;
  w: number;
  h: number;
  /** Where the text starts; it is set on the plate's middle line. */
  textX: number;
  chip: Chip | null;
  /** The pointer's tip, 6 px under the plate's foot; null when a city label was moved inside. */
  pointer: { x: number; y: number } | null;
  /** The plate plus 3 px on every side, and its pointer: what placing compares. */
  box: Box;
  /** Where the label is anchored before any move: the middle of its foot. */
  anchorX: number;
  foot: number;
};

function chipStyleFor(label: TextStyle): TextStyle {
  return {
    size: label.size - 1,
    weight: 700,
    letterSpacing: CHIP_LETTER_SPACING,
  };
}

export function makePlate(
  kind: Plate["kind"],
  region: number,
  text: string,
  style: TextStyle,
  chipText: string | null,
  anchorX: number,
  foot: number,
  measure: Measure,
): Plate {
  const tw = measure(text, style);
  const chipStyle: TextStyle = {
    ...chipStyleFor(style),
  };
  const chipW = chipText ? measure(chipText, chipStyle) + 2 * CHIP_TEXT_PAD : 0;
  const w = chipText
    ? PLATE_PAD + tw + CHIP_GAP + chipW + CHIP_INSET_RIGHT
    : PLATE_PAD + tw + PLATE_PAD;
  const h = style.size + PLATE_EXTRA_H;
  const x0 = anchorX - w / 2;
  const y0 = foot - h;
  const p: Plate = {
    kind,
    region,
    text,
    style,
    x0,
    y0,
    w,
    h,
    textX: x0 + PLATE_PAD,
    chip: null,
    pointer: { x: anchorX, y: foot + POINTER_H },
    box: [0, 0, 0, 0],
    anchorX,
    foot,
  };
  if (chipText) {
    const cx0 = x0 + PLATE_PAD + tw + CHIP_GAP;
    p.chip = {
      text: chipText,
      style: chipStyle,
      x0: cx0,
      y0: y0 + CHIP_INSET_Y,
      w: chipW,
      h: h - 2 * CHIP_INSET_Y,
      textX: cx0 + CHIP_TEXT_PAD,
    };
  }
  p.box = boxOf(p);
  return p;
}

function boxOf(p: Plate): Box {
  return [
    p.x0 - BOX_PAD,
    p.y0 - BOX_PAD,
    p.x0 + p.w + BOX_PAD,
    Math.max(p.y0 + p.h + BOX_PAD, p.pointer ? p.pointer.y : -Infinity),
  ];
}

export function shift(p: Plate, dx: number, dy: number): Plate {
  const moved: Plate = {
    ...p,
    x0: p.x0 + dx,
    y0: p.y0 + dy,
    textX: p.textX + dx,
    chip: p.chip
      ? {
          ...p.chip,
          x0: p.chip.x0 + dx,
          y0: p.chip.y0 + dy,
          textX: p.chip.textX + dx,
        }
      : null,
    pointer: null,
  };
  moved.box = boxOf(moved);
  return moved;
}

/** A plate moved 6 px inside the map, losing its pointer, where it would come nearer its edge. */
export function movedInside(p: Plate, size: Size): Plate {
  const [x0, y0, x1, y1] = p.box;
  const dx =
    Math.max(0, CITY_EDGE - x0) - Math.max(0, x1 - (size.width - CITY_EDGE));
  const dy =
    Math.max(0, CITY_EDGE - y0) - Math.max(0, y1 - (size.height - CITY_EDGE));
  return dx || dy ? shift(p, dx, dy) : p;
}

/** Whether two boxes come nearer than `gap` px; with a gap of 0, whether they overlap. */
export function near(a: Box, b: Box, gap: number): boolean {
  return (
    a[0] - gap < b[2] &&
    a[2] + gap > b[0] &&
    a[1] - gap < b[3] &&
    a[3] + gap > b[1]
  );
}

/** A city label's text style at a tier (DESIGN.md §2.4). */
export function cityLabelStyle(tier: ZoomTier): TextStyle {
  const t = MAP_TYPE.cityLabel;
  return {
    size: tier === "national" ? t.sizeNational : t.size,
    weight: t.weight,
    letterSpacing: t.letterSpacing,
  };
}

/** A banner's text style at a tier (DESIGN.md §2.4). */
export function bannerStyle(tier: ZoomTier): TextStyle {
  const t = MAP_TYPE.banner;
  return {
    size: tier === "national" ? t.sizeNational : t.size,
    weight: t.weight,
    letterSpacing: t.letterSpacing,
  };
}

export type Placed = {
  tier: ZoomTier;
  cityLabels: Plate[];
  banners: Plate[];
  /** Banners that were tried and dropped (they do not count towards the cap). */
  dropped: number;
};

type Size = { width: number; height: number };

/**
 * DESIGN.md §3.5's placing: city labels first, most populous first, each dropped only when its box
 * overlaps one already placed, and moved 6 px inside the map (losing its pointer) when it would
 * come nearer its edge; then banners, most populous first, until the tier's cap or the list's end,
 * each dropped when its box comes within the tier's distance of a placed box or within 4 px of the
 * map's edge.
 */
export function placeNames(
  index: Pick<NameIndex, "cities" | "others" | "cityTierBanners">,
  view: View,
  size: Size,
  measure: Measure,
): Placed {
  const tier = zoomTier(view.s);
  const { s } = view;
  const placed: Box[] = [];
  const cityLabels: Plate[] = [];
  const banners: Plate[] = [];

  if (tier !== "city") {
    const style = cityLabelStyle(tier);
    for (const city of index.cities) {
      const at = mapToScreen(view, size, city.x, city.top);
      let p = makePlate(
        "city",
        -1,
        city.shortName.toUpperCase(),
        style,
        city.chip,
        at.x,
        at.y - (0.7 * s + 4),
        measure,
      );
      // Only a label that reaches the map element, or whose city's top row is in it, is placed.
      const reaches = near(p.box, [0, 0, size.width, size.height], 0);
      const inside =
        at.x >= 0 && at.x <= size.width && at.y >= 0 && at.y <= size.height;
      if (!reaches && !inside) continue;
      p = movedInside(p, size);
      if (placed.some((b) => near(p.box, b, 0))) continue;
      placed.push(p.box);
      cityLabels.push(p);
    }
  }

  const style = bannerStyle(tier);
  const candidates = tier === "city" ? index.cityTierBanners : index.others;
  const cap = BANNER_CAP[tier];
  const gap = BANNER_GAP[tier];
  const lift = tier === "city" ? 0.3 * s : 0.62 * s + 3;
  let dropped = 0;
  for (const r of candidates) {
    if (banners.length >= cap) break;
    const at = mapToScreen(view, size, r.x, r.y);
    // Off the map element: not tried, so neither placed nor dropped.
    if (at.x < 0 || at.x > size.width || at.y < 0 || at.y > size.height + lift)
      continue;
    const p = makePlate(
      "banner",
      r.region,
      r.name.toUpperCase(),
      style,
      null,
      at.x,
      at.y - lift,
      measure,
    );
    const [x0, y0, x1, y1] = p.box;
    if (
      x0 < BANNER_EDGE ||
      y0 < BANNER_EDGE ||
      x1 > size.width - BANNER_EDGE ||
      y1 > size.height - BANNER_EDGE ||
      placed.some((b) => near(p.box, b, gap))
    ) {
      dropped++;
      continue;
    }
    placed.push(p.box);
    banners.push(p);
  }
  return { tier, cityLabels, banners, dropped };
}

// ---- names inside hexes ----

/** The style of a name inside a hex at hex width `s`. */
export function hexNameStyle(s: number): TextStyle {
  const t = MAP_TYPE.hexName;
  return {
    size: Math.min(t.max, Math.max(t.min, t.k * s)),
    weight: t.weight,
    letterSpacing: t.letterSpacing,
  };
}

/**
 * A region's name broken only at spaces into lines no wider than 0.84 × s, each taking as many
 * words as fit; a word wider than that stands alone. Null when it needs more than three lines.
 */
export function wrapHexName(
  name: string,
  s: number,
  measure: Measure,
): string[] | null {
  const t = MAP_TYPE.hexName;
  const style = hexNameStyle(s);
  const max = t.maxWidth * s;
  const lines: string[] = [];
  let cur = "";
  for (const word of name.split(" ")) {
    if (!word) continue;
    const next = cur ? `${cur} ${word}` : word;
    if (cur && measure(next, style) > max) {
      lines.push(cur);
      cur = word;
    } else cur = next;
  }
  if (cur) lines.push(cur);
  return lines.length > t.maxLines ? null : lines;
}

export type HexName = {
  region: number;
  seat: number;
  lines: string[];
  style: TextStyle;
  /** The middle of the first line, and the distance between lines' middles. */
  x: number;
  y: number;
  lineHeight: number;
};

const LIGHTS = parseHex(MAP.lights);

/**
 * The colour of a name in hex `id` (ruling 4): 4.2a's text colour on what is under it, which is the
 * hex's fill or, on the terrain view, the settlement core drawn over it where the core's opacity is
 * above 0.37.
 */
export function hexNameColour(
  data: FirstStage,
  choice: LayerChoice,
  id: number,
): string {
  const fill = hexFill(data, choice, id);
  const core = choice.layer === "terrain" ? coreOpacity(data.hexes.pop[id]) : 0;
  return textColourOn(core > CORE.glyphCutoff ? mix(fill, LIGHTS, core) : fill);
}

// ---- the sea: island names and inset labels ----

export type SeaLine = {
  text: string;
  style: TextStyle;
  /** `seaInk` for an inset's name, else `seaInkSoft`. */
  soft: boolean;
  /** The middle of the line's top. */
  x: number;
  y: number;
};

const ISLAND_STYLE: TextStyle = {
  size: MAP_TYPE.islandNote.size,
  weight: MAP_TYPE.islandNote.weight,
  letterSpacing: 0,
  italic: true,
};
const INSET_NOTE_STYLE: TextStyle = {
  size: 11,
  weight: 400,
  letterSpacing: 0,
  italic: true,
};
const INSET_NAME_FROM = 5;
const INSET_GAPS = [4, 19, 33];
const ISLAND_BELOW = 0.75;

/** The inset ring's radius in CSS px at hex width `s`. */
export function insetRingRadius(s: number): number {
  return Math.max(INSET_RING.radius * s, INSET_RING.minRadius);
}

/**
 * An inset hex's label (DESIGN.md §6.1): from s = 5 its short name in capitals, from s = 14 also
 * "not in its true place" and its `truly` sentence. `y` is measured from under the ring.
 */
export function insetLabelLines(
  inset: Pick<Inset, "shortName" | "truly">,
  s: number,
): Omit<SeaLine, "x">[] {
  if (s < INSET_NAME_FROM) return [];
  const t = MAP_TYPE.insetName;
  const small = s < ZOOM.stateFrom;
  const lines: Omit<SeaLine, "x">[] = [
    {
      text: inset.shortName.toUpperCase(),
      style: {
        size: small ? t.sizeSmall : t.size,
        weight: t.weight,
        letterSpacing: t.letterSpacing,
      },
      soft: false,
      y: INSET_GAPS[0],
    },
  ];
  if (!small) {
    lines.push(
      {
        text: "not in its true place",
        style: INSET_NOTE_STYLE,
        soft: true,
        y: INSET_GAPS[1],
      },
      {
        text: inset.truly,
        style: INSET_NOTE_STYLE,
        soft: true,
        y: INSET_GAPS[2],
      },
    );
  }
  return lines;
}

// ---- everything on the names canvas ----

export type NamesLayout = {
  placed: Placed;
  hexNames: HexName[];
  islands: SeaLine[];
  insets: SeaLine[];
};

/**
 * Everything the names canvas draws for `view`. Names inside hexes, island names and inset labels
 * are laid out over the whole canvas (the map element plus `margin` each side); city labels and
 * banners are placed against the map element. `marked` holds the hexes that carry markers.
 */
export function layoutNames(
  index: NameIndex,
  view: View,
  size: Size,
  margin: { x: number; y: number },
  measure: Measure,
  marked: ReadonlySet<number>,
): NamesLayout {
  const tier = zoomTier(view.s);
  const { s } = view;
  const inArea = (x: number, y: number, pad: number) =>
    x >= -margin.x - pad &&
    x <= size.width + margin.x + pad &&
    y >= -margin.y - pad &&
    y <= size.height + margin.y + pad;

  const hexNames: HexName[] = [];
  if (tier === "city") {
    const style = hexNameStyle(s);
    const lineHeight = MAP_TYPE.hexName.lineHeight * style.size;
    for (const r of index.inHex) {
      const at = mapToScreen(view, size, r.x, r.y);
      if (!inArea(at.x, at.y, s)) continue;
      const lines = wrapHexName(r.name, s, measure);
      if (!lines) continue;
      const lift = marked.has(r.seat) ? 0.11 * s : 0;
      hexNames.push({
        region: r.region,
        seat: r.seat,
        lines,
        style,
        x: at.x,
        y: at.y - ((lines.length - 1) * lineHeight) / 2 - lift,
        lineHeight,
      });
    }
  }

  const islands: SeaLine[] = [];
  if (tier !== "national") {
    for (const isl of index.islands) {
      const at = mapToScreen(view, size, isl.x, isl.bottom);
      const y = at.y + ISLAND_BELOW * s;
      if (!inArea(at.x, y, 200)) continue;
      islands.push({
        text: isl.name,
        style: ISLAND_STYLE,
        soft: true,
        x: at.x,
        y,
      });
    }
  }

  const insets: SeaLine[] = [];
  const ring = insetRingRadius(s);
  for (const inset of index.insets) {
    const at = mapToScreen(view, size, inset.x, inset.y);
    if (!inArea(at.x, at.y, ring + 250)) continue;
    for (const line of insetLabelLines(inset, s))
      insets.push({ ...line, x: at.x, y: at.y + ring + line.y });
  }

  return {
    placed: placeNames(index, view, size, measure),
    hexNames,
    islands,
    insets,
  };
}

/**
 * 5.1d, ruling 9: every line the names inside hexes break into at the city tier's first s and at
 * the region view's largest (62), each once. The canvas measures them after loading, so a search
 * result's fly does not pay for their first drawing mid-flight (Fable measured 37 to 52 ms on the
 * slowed phone without this, 15 to 22 ms with it). Those two s are the ruling's: between 44 and
 * about 56 the size stays at its 8.5 px floor while the width allowed grows, so a few lines broken
 * at an s in between are not among these, and above about 56 the size is drawn at others.
 */
export function hexNameLines(index: NameIndex, measure: Measure): string[] {
  const lines = new Set<string>();
  for (const r of index.inHex)
    for (const s of [ZOOM.cityFrom, REGION_MAX_S])
      for (const line of wrapHexName(r.name, s, measure) ?? []) lines.add(line);
  return [...lines];
}

/**
 * Every string the names canvas draws at a fixed size, with its style: city labels and chips,
 * banners, island names and inset labels (names inside hexes scale with s and are left out). The
 * canvas shapes them once after loading, so the first redraw of a gesture does not pay for it.
 */
export function fixedTexts(index: NameIndex): [string, TextStyle][] {
  const out: [string, TextStyle][] = [];
  for (const tier of ["national", "state"] as const) {
    const label = cityLabelStyle(tier);
    for (const c of index.cities) {
      out.push([c.shortName.toUpperCase(), label]);
      if (c.chip) out.push([c.chip, chipStyleFor(label)]);
    }
    for (const r of index.others)
      out.push([r.name.toUpperCase(), bannerStyle(tier)]);
  }
  for (const r of index.cityTierBanners)
    if (index.cityRegions.has(r.region))
      out.push([r.name.toUpperCase(), bannerStyle("city")]);
  for (const i of index.islands) out.push([i.name, ISLAND_STYLE]);
  for (const inset of index.insets)
    for (const s of [INSET_NAME_FROM, ZOOM.stateFrom])
      for (const line of insetLabelLines(inset, s))
        out.push([line.text, line.style]);
  return out;
}
