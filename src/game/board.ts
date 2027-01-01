// The game's board (GAME.md §3): 157 places made from the site's own data. `boardFile` runs when the
// site is built and gives game.v1.json's content; `makeBoard` turns its places into what the rules
// read. A place's index is its position in code order, so "the lower place code" is the lower index.
import type { Region, SiteData, StateCode } from "../lib/data";

export const SUPPLIES = ["food", "production", "science"] as const;
export type Supply = 0 | 1 | 2;

export type Place = {
  /** Its region's code; a capital's is its city-centre region's. */
  code: string;
  name: string;
  state: StateCode;
  /** A capital city as one place. */
  capital: boolean;
  people: number;
  /** The levels of Food, Production and Science that its game yields start from. */
  yields: [number, number, number];
  gold: number;
  hazard: number;
  landmass: string;
  /** The hex it is measured from. */
  q: number;
  r: number;
};

export type BoardFile = {
  version: 1;
  /** In code order. */
  places: Place[];
  /** The place each of the map's regions belongs to, by region index; -1 off the board. */
  placeOf: number[];
};

export type Board = {
  places: readonly Place[];
  size: number;
  /** Hexes between places a and b, at a × size + b. */
  distance: Int32Array;
  /** All the board's people. */
  people: number;
  /** The board's starting total of each supply, in levels. */
  levels: readonly number[];
  /** Place indexes, most people first, then the lower code: the order of sharing's ties. */
  byPeople: Int32Array;
  /** Each place's position in `byPeople`. */
  rank: Int32Array;
};

/** GAME.md §3's table: each capital's name, and its city-centre region by code. */
const CAPITALS: Record<string, string> = {
  "11703": "Sydney",
  "20604": "Melbourne",
  "30501": "Brisbane",
  "40101": "Adelaide",
  "50302": "Perth",
  "60105": "Hobart",
  "70101": "Darwin",
  "80105": "Canberra",
};
/** Left off the board beside the inset regions: 5 people and no Food, Production or Science yield. */
const ILLAWARRA_CATCHMENT_RESERVE = "10702";
/** Drawn on the island's landmass, but the Fleurieu Peninsula is mainland (rule 2). */
const FLEURIEU_KANGAROO_ISLAND = "40701";

type YieldName = (typeof SUPPLIES)[number] | "gold" | "hazard";

function peopleOf(region: Region): number {
  const people = region.metrics.population;
  if (typeof people !== "number")
    throw new Error(`${region.code} ${region.name} has no population`);
  return people;
}

/** The average of the regions' yields, weighted by population, to the nearest whole number. */
function averageYield(regions: Region[], id: YieldName): number {
  let sum = 0;
  let people = 0;
  for (const region of regions) {
    const level = region.yields[id];
    if (level === null) continue;
    sum += peopleOf(region) * level;
    people += peopleOf(region);
  }
  if (people === 0) throw new Error(`no ${id} yield in ${regions[0].name}`);
  return Math.round(sum / people);
}

/** game.v1.json's content (written by src/app/data/game.v1.json/route.ts). */
export function boardFile(
  data: Pick<SiteData, "hexes" | "regions" | "map">,
): BoardFile {
  const { hexes, map } = data;
  const places: Place[] = [];
  const add = (
    region: Region,
    rest: Pick<Place, "name" | "capital" | "people"> &
      Record<YieldName, number>,
  ) => {
    const { name, capital, people, gold, hazard } = rest;
    places.push({
      code: region.code,
      name,
      state: region.state,
      capital,
      people,
      yields: [rest.food, rest.production, rest.science],
      gold,
      hazard,
      landmass:
        region.code === FLEURIEU_KANGAROO_ISLAND
          ? "Mainland"
          : map.landmasses[hexes.landmass[region.seatHex]],
      q: hexes.q[region.seatHex],
      r: hexes.r[region.seatHex],
    });
  };

  const cities = new Map<string, Region[]>();
  for (const region of data.regions.regions) {
    if (region.inset || region.code === ILLAWARRA_CATCHMENT_RESERVE) continue;
    if (region.capitalCity !== null) {
      const city = cities.get(region.capitalCity);
      if (city) city.push(region);
      else cities.set(region.capitalCity, [region]);
      continue;
    }
    const level = (id: YieldName) => {
      const value = region.yields[id];
      if (value === null)
        throw new Error(`${region.code} ${region.name} has no ${id} yield`);
      return value;
    };
    add(region, {
      name: region.name,
      capital: false,
      people: peopleOf(region),
      food: level("food"),
      production: level("production"),
      science: level("science"),
      gold: level("gold"),
      // Jervis Bay has no Hazard yield, so it is never struck (rule 8).
      hazard: region.yields.hazard ?? 0,
    });
  }
  for (const [city, regions] of cities) {
    const centre = regions.find((region) => region.code in CAPITALS);
    if (!centre) throw new Error(`${city} has no city-centre region`);
    const average = (id: YieldName) => averageYield(regions, id);
    add(centre, {
      name: CAPITALS[centre.code],
      capital: true,
      people: regions.reduce((sum, region) => sum + peopleOf(region), 0),
      food: average("food"),
      production: average("production"),
      science: average("science"),
      gold: average("gold"),
      hazard: average("hazard"),
    });
  }
  places.sort(byCode);
  const index = new Map(places.map((place, i) => [place.code, i]));
  const placeOf = data.regions.regions.map((region) => {
    const city = cities.get(region.capitalCity ?? "");
    const centre = city?.find(({ code }) => code in CAPITALS) ?? region;
    return index.get(centre.code) ?? -1;
  });
  return { version: 1, places, placeOf };
}

/** game.v1.json as the page fetched it. Throws if it is not a board, so that the page can say so. */
export function readBoardFile(raw: unknown): BoardFile {
  const file = raw as Partial<BoardFile> | null;
  const numbers = (values: unknown, count: number) =>
    Array.isArray(values) &&
    values.length === count &&
    values.every((v) => Number.isFinite(v));
  const isPlace = (p: Partial<Place> | null) =>
    typeof p?.code === "string" &&
    typeof p.name === "string" &&
    typeof p.landmass === "string" &&
    numbers(p.yields, 3) &&
    numbers([p.people, p.gold, p.hazard, p.q, p.r], 5);
  const { places, placeOf } = file ?? {};
  if (
    file?.version !== 1 ||
    !Array.isArray(places) ||
    places.length === 0 ||
    !places.every(isPlace) ||
    !Array.isArray(placeOf) ||
    !placeOf.every((p) => Number.isInteger(p) && p < places.length)
  )
    throw new Error("game.v1.json is not a version 1 board");
  return file as BoardFile;
}

const byCode = (a: Place, b: Place) =>
  a.code < b.code ? -1 : a.code > b.code ? 1 : 0;

export function makeBoard(unordered: readonly Place[]): Board {
  const places = [...unordered].sort(byCode);
  const size = places.length;
  const distance = new Int32Array(size * size);
  places.forEach((a, i) =>
    places.forEach((b, j) => {
      const q = a.q - b.q;
      const r = a.r - b.r;
      distance[i * size + j] = Math.max(
        Math.abs(q),
        Math.abs(r),
        Math.abs(q + r),
      );
    }),
  );
  const byPeople = Int32Array.from(places.keys()).sort(
    (a, b) => places[b].people - places[a].people || a - b,
  );
  const rank = new Int32Array(size);
  byPeople.forEach((place, position) => (rank[place] = position));
  return {
    places,
    size,
    distance,
    people: places.reduce((sum, p) => sum + p.people, 0),
    levels: [0, 1, 2].map((k) =>
      places.reduce((sum, p) => sum + p.yields[k], 0),
    ),
    byPeople,
    rank,
  };
}
