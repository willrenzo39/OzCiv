// The game's board as the map's drawing code takes it (GAME-TICKETS.md, G2): the map's own hexes with
// places in the regions' stead, a fill for each place, and the names. Pure.
import type { Board, BoardFile } from "../../game/board";
import { levelText, type Look } from "../../game/look";
import { KIND_COAST_RING, KIND_INSET, type HexFile } from "../../lib/data";
import { hexCentre, type Point } from "../../lib/hex";
import {
  bannerStyle,
  makePlate,
  movedInside,
  near,
  placeNames,
  shift,
  type Measure,
  type NameIndex,
  type Plate,
  type RegionName,
} from "../../lib/names";
import { MAP } from "../../lib/tokens";
import { mapToScreen, zoomTier, type View } from "../../lib/view";
import { buildTopology, hexAtPoint, type Topology } from "../../lib/topology";
import type { Size } from "../map/camera";
import { emptyGlyphs, layOut, type BaseScene } from "../map/scene";
import { servedColour } from "./tokens";

export type BoardMap = {
  board: Board;
  kind: readonly number[];
  /** The place each hex belongs to; the board's size for land off the board, -1 for the sea. */
  placeOfHex: readonly number[];
  /** A "region" here is a place; the one after the last is the land off the board. */
  topo: Topology;
  plane: ReturnType<typeof layOut>;
  /** The hexes drawn as shallow sea: the coast ring and the sea wonders. */
  shallow: number[];
  /** Each place's centre, in map units: the hex it is measured from. */
  centres: Point[];
};

/** hexes.v1.json as the page fetched it. Throws if the board cannot be drawn with it. */
export function readHexFile(raw: unknown, placeOf: readonly number[]): HexFile {
  const file = raw as Partial<HexFile> | null;
  const lists = [file?.q, file?.r, file?.kind, file?.landmass, file?.region];
  if (
    file?.version !== 1 ||
    !file.count ||
    !lists.every((l) => Array.isArray(l) && l.length === file.count) ||
    !file.region!.every((region) => region < placeOf.length)
  )
    throw new Error("hexes.v1.json is not a version 1 grid");
  return file as HexFile;
}

export function boardMap(
  board: Board,
  placeOf: BoardFile["placeOf"],
  hexes: HexFile,
): BoardMap {
  const off = board.size;
  // The inset regions are off the board and their hexes stand in the open sea: they are left out.
  const keep = [...hexes.kind.keys()].filter(
    (id) => hexes.kind[id] !== KIND_INSET,
  );
  const only = (list: readonly number[]) => keep.map((id) => list[id]);
  const kind = only(hexes.kind);
  const ground = {
    count: keep.length,
    q: only(hexes.q),
    r: only(hexes.r),
    kind,
    landmass: only(hexes.landmass),
    region: only(hexes.region).map((region) => {
      if (region < 0) return -1;
      return placeOf[region] < 0 ? off : placeOf[region];
    }),
  };
  return {
    board,
    kind,
    placeOfHex: ground.region,
    topo: buildTopology({
      hexes: ground,
      regions: { regions: [...board.places, { code: "", state: "NSW" }] },
    }),
    plane: layOut(ground),
    shallow: [...kind.keys()].filter((id) => kind[id] >= KIND_COAST_RING),
    centres: board.places.map(({ q, r }) => hexCentre(q, r)),
  };
}

/** The base canvas's content: every place in the colour of its served level. */
export function boardScene(map: BoardMap, look: Look): BaseScene {
  const fills = new Map<string, number[]>();
  const add = (style: string, ids: readonly number[]) => {
    const group = fills.get(style);
    if (group) group.push(...ids);
    else fills.set(style, [...ids]);
  };
  look.places.forEach((place, i) =>
    add(servedColour(place), map.topo.regionHexes[i]),
  );
  add(MAP.nodata, map.topo.regionHexes[map.board.size]);
  return {
    ...map.plane,
    shallow: { style: MAP.shallow, ids: map.shallow },
    landFills: [...fills].map(([style, ids]) => ({ style, ids })),
    cores: [],
    glyphs: emptyGlyphs(),
    insets: [],
    insetGlyphs: emptyGlyphs(),
  };
}

/** The place under a map point, or -1: the sea, and the land off the board. */
export function placeAt(map: BoardMap, x: number, y: number): number {
  const hex = hexAtPoint(map.topo, x, y);
  if (hex < 0) return -1;
  const place = map.placeOfHex[hex];
  return place === map.board.size ? -1 : place;
}

export type BoardNames = Pick<
  NameIndex,
  "cities" | "others" | "cityTierBanners"
>;

/**
 * The names as the map's own placing takes them (src/lib/names.ts). A capital's label carries its
 * served level at every zoom (S10): in the chip, and close in, where the map has banners alone,
 * after the name.
 */
export function boardNames(map: BoardMap, look: Look): BoardNames {
  const { board, topo, centres, plane } = map;
  const banner = (i: number, name: string): RegionName => ({
    region: i,
    name,
    seat: -1,
    ...centres[i],
    population: board.places[i].people,
    hexCount: topo.regionHexes[i].length,
  });
  const order = [...board.byPeople];
  const capitals = order.filter((i) => board.places[i].capital);
  const level = (i: number) => levelText(look.places[i].served);
  const name = (i: number) => board.places[i].name;
  return {
    cities: capitals.map((i) => {
      const xs = topo.regionHexes[i].map((id) => plane.x[id]);
      const ys = topo.regionHexes[i].map((id) => plane.y[id]);
      return {
        shortName: name(i),
        x: (Math.min(...xs) + Math.max(...xs)) / 2,
        top: Math.min(...ys),
        population: board.places[i].people,
        chip: level(i),
      };
    }),
    others: order
      .filter((i) => !board.places[i].capital)
      .map((i) => banner(i, name(i))),
    cityTierBanners: [
      ...capitals.map((i) => banner(i, `${name(i)} ${level(i)}`)),
      ...order
        .filter((i) => !board.places[i].capital)
        .map((i) => banner(i, name(i))),
    ],
  };
}

/**
 * The plates to draw. Far out only the capitals are named, and the map's placing would drop one that
 * overlaps a larger one (Canberra under Sydney in a small window); here it goes beside or under its
 * place instead, because a capital always carries its level.
 */
export function placePlates(
  names: BoardNames,
  view: View,
  size: Size,
  measure: Measure,
): { capitals: Plate[]; banners: Plate[] } {
  if (zoomTier(view.s) !== "national") {
    const { cityLabels, banners } = placeNames(names, view, size, measure);
    return { capitals: cityLabels, banners };
  }
  const capitals: Plate[] = [];
  for (const city of names.cities) {
    const alone = placeNames(
      { cities: [city], others: [], cityTierBanners: [] },
      view,
      size,
      measure,
    );
    for (const plate of alone.cityLabels) {
      const aside = plate.w / 2 + 2 * view.s + 6;
      const down = plate.h + 2 * view.s + 10;
      const boxes = capitals.map((other) => other.box);
      capitals.push(
        clearOf(boxes, plate, size, [
          [-aside, down / 2],
          [aside, down / 2],
          [0, down],
          [-aside, down],
          [aside, down],
        ]),
      );
    }
  }
  return { capitals, banners: [] };
}

/** A plate where it is, or moved by the first of `moves` that clears the boxes, or where it is if none does. */
function clearOf(
  boxes: readonly Plate["box"][],
  plate: Plate,
  size: Size,
  moves: readonly (readonly [number, number])[],
): Plate {
  const clear = (p: Plate) => boxes.every((box) => !near(p.box, box, 0));
  if (clear(plate)) return plate;
  for (const [dx, dy] of moves) {
    const moved = movedInside(shift(plate, dx, dy), size);
    if (clear(moved)) return moved;
  }
  return plate;
}

/** Whether a point of the map element, in CSS px, is on it. */
export const isOnMap = ({ x, y }: Point, { width, height }: Size) =>
  x >= 0 && y >= 0 && x <= width && y <= height;

/** Px from the hex a place is measured from to its name, which a mark's radius fits in. */
const NAME_OFF = 12;
/** Where a name may move to, the nearest first. */
const NAME_MOVES = Array.from({ length: 41 * 31 }, (_, i) => [
  ((i % 41) - 20) * 10,
  (Math.floor(i / 41) - 15) * 8,
]).sort((a, b) => Math.hypot(...a) - Math.hypot(...b)) as [number, number][];

/**
 * Far out only the capitals are named, so the place pointed at or picked gets its name here: over its
 * hex, or at the nearest spot where no capital's label hides it. A place that is only picked has no
 * name while its hex is off the map.
 */
export function namePlate(
  map: BoardMap,
  { place, pointedAt }: { place: number; pointedAt: boolean },
  view: View,
  size: Size,
  measure: Measure,
  capitals: readonly Plate[],
): Plate | null {
  const { x, y } = map.centres[place];
  const at = mapToScreen(view, size, x, y);
  if (!pointedAt && !isOnMap(at, size)) return null;
  const plate = makePlate(
    "banner",
    place,
    map.board.places[place].name.toUpperCase(),
    bannerStyle("state"),
    null,
    at.x,
    at.y - NAME_OFF,
    measure,
  );
  const mark = NAME_OFF - 3;
  return clearOf(
    [
      ...capitals.map((capital) => capital.box),
      [at.x - mark, at.y - mark, at.x + mark, at.y + mark],
    ],
    movedInside(plate, size),
    size,
    NAME_MOVES,
  );
}
