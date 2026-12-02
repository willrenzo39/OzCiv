// Session 5.1d, ruling 2: what a search finds and in what order. Pure: from the site files the map
// already has, it knows the 340 regions, the places listed inside them (`aka`) and the 40 wonders.
import type { SiteData } from "./data";

/** Drops accents, makes lower case, drops apostrophes, turns every other run of characters that
 * are not a to z or 0 to 9 into one space, and trims. */
export function normalise(text: string): string {
  return text
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

/** Whether a normalised text starts with the normalised query. */
function startsWith(text: string, q: string) {
  return text.startsWith(q);
}
/** Whether a normalised text holds the normalised query at a later word (after a space). */
function laterWord(text: string, q: string) {
  return text.includes(` ${q}`);
}

type Entry = {
  region: number;
  name: string;
  aka: { text: string; norm: string }[];
  wonders: { text: string; norm: string }[];
  population: number;
  code: string;
};

export type SearchIndex = readonly Entry[];

/** The normalised texts search reads, built once from the site files. */
export function searchIndex(data: SiteData): SearchIndex {
  const regions = data.regions.regions;
  const byCode = new Map(regions.map((r, i) => [r.code, i]));
  const wonders: { text: string; norm: string }[][] = regions.map(() => []);
  for (const p of data.points.points) {
    if (p.kind !== "wonder") continue;
    const i = byCode.get(p.region);
    if (i !== undefined)
      wonders[i].push({ text: p.name, norm: normalise(p.name) });
  }
  return regions.map((r, i) => ({
    region: i,
    name: normalise(r.name),
    aka: r.aka.map((text) => ({ text, norm: normalise(text) })),
    wonders: wonders[i],
    population: Number(r.metrics.population ?? 0),
    code: r.code,
  }));
}

export type SearchResult = {
  /** The region's index. */
  region: number;
  /** 0 to 4, as ruling 2 numbers them. */
  rank: number;
  /** The place inside the region or the wonder that matched, for ranks 2 to 4; else null. */
  place: string | null;
};

/** Every region a query finds, best first. Under two characters once normalised it finds none. */
export function searchRegions(
  index: SearchIndex,
  query: string,
): SearchResult[] {
  const q = normalise(query);
  if (q.length < 2) return [];
  const found: (SearchResult & { population: number; code: string })[] = [];
  for (const e of index) {
    let rank = -1;
    let place: string | null = null;
    if (startsWith(e.name, q)) rank = 0;
    else if (laterWord(e.name, q)) rank = 1;
    else {
      const a = e.aka.find((x) => startsWith(x.norm, q));
      const b = a ? undefined : e.aka.find((x) => laterWord(x.norm, q));
      const w =
        a || b
          ? undefined
          : e.wonders.find(
              (x) => startsWith(x.norm, q) || laterWord(x.norm, q),
            );
      if (a) [rank, place] = [2, a.text];
      else if (b) [rank, place] = [3, b.text];
      else if (w) [rank, place] = [4, w.text];
    }
    if (rank >= 0)
      found.push({
        region: e.region,
        rank,
        place,
        population: e.population,
        code: e.code,
      });
  }
  found.sort(
    (x, y) =>
      x.rank - y.rank ||
      y.population - x.population ||
      (x.code < y.code ? -1 : x.code > y.code ? 1 : 0),
  );
  return found.map(({ region, rank, place }) => ({ region, rank, place }));
}

/** The three numbers in the nothing-found sentence, counted from the site files (ruling 3). */
export function searchCounts(data: SiteData) {
  return {
    regions: data.regions.regions.length,
    places: data.regions.regions.reduce((n, r) => n + r.aka.length, 0),
    wonders: data.points.points.filter((p) => p.kind === "wonder").length,
  };
}
