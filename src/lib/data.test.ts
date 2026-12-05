import { describe, expect, it } from "vitest";
import {
  checkSiteData,
  DataError,
  loadFirstStage,
  loadRest,
  SITE_FILES,
  takeEarly,
  type SiteFileName,
} from "./data";
import { readSiteFile } from "../test/site-files";

type Json = Record<string, unknown>;

/** Small made-up site files: three hexes, and only the fields the loader checks. */
function madeUp(): Record<SiteFileName, Json> {
  const perHex = () => [0, 0, 0];
  return {
    hexes: {
      version: 1,
      count: 3,
      q: perHex(),
      r: perHex(),
      region: perHex(),
      kind: perHex(),
      landmass: perHex(),
      pop: perHex(),
      displaced: perHex(),
      hazard: { cyclones: perHex(), blackSummer: perHex() },
    },
    terrain: { version: 1, count: 3, terrain: perHex(), feature: perHex() },
    regions: { version: 1, count: 0, regions: [] },
    map: { version: 1, landmasses: [], cities: [], insets: [] },
    points: { version: 1, count: 0, points: [] },
    national: { version: 1, metrics: [] },
    sources: { version: 1, sources: [] },
    badges: { version: 1, badges: [], fallbacks: [] },
    yields: { version: 1, yields: [] },
  };
}

describe("acceptance row 2: the loader's checks", () => {
  it("accepts the made-up files as they are", () => {
    expect(checkSiteData(madeUp()).hexes.count).toBe(3);
  });

  it.each(SITE_FILES)(
    "refuses %s.v1.json with a version of 2, naming the file",
    (name) => {
      const files = madeUp();
      files[name].version = 2;
      expect(() => checkSiteData(files)).toThrow(DataError);
      expect(() => checkSiteData(files)).toThrow(`${name}.v1.json`);
    },
  );

  it.each([
    ["hexes", "pop"],
    ["hexes", "q"],
    ["hexes", "hazard.blackSummer"],
    ["terrain", "feature"],
  ] as const)(
    "refuses %s.v1.json with %s one entry short, naming the file",
    (name, path) => {
      const files = madeUp();
      const keys = path.split(".");
      let holder = files[name];
      for (const key of keys.slice(0, -1)) holder = holder[key] as Json;
      (holder[keys.at(-1)!] as unknown[]).pop();
      expect(() => checkSiteData(files)).toThrow(`${name}.v1.json`);
      expect(() => checkSiteData(files)).toThrow(path);
    },
  );

  it("does not trust count: a count that matches no array is refused", () => {
    const files = madeUp();
    files.hexes.count = 4;
    expect(() => checkSiteData(files)).toThrow("hexes.v1.json");
  });

  it("refuses terrain.v1.json whose count differs from hexes.v1.json's", () => {
    const files = madeUp();
    const terrain = files.terrain;
    terrain.count = 2;
    (terrain.terrain as unknown[]).pop();
    (terrain.feature as unknown[]).pop();
    expect(() => checkSiteData(files)).toThrow("terrain.v1.json");
  });

  it("refuses a file that is not an object", () => {
    const files = madeUp() as Record<SiteFileName, unknown>;
    files.map = null;
    expect(() => checkSiteData(files as Record<SiteFileName, Json>)).toThrow(
      "map.v1.json",
    );
  });

  // PHASES 6.1d, ruling 4: the first stage (a made-up first file and six site files), then the
  // rest's three; each of the ten files is asked for once.
  it("fetches the ten files from /data/ in two stages and checks them", async () => {
    const asked: string[] = [];
    const first = { version: 1, count: 0, regions: [] };
    const fakeFetch = async (url: string) => {
      asked.push(url);
      const name = url.replace("/data/", "").replace(".v1.json", "");
      return new Response(
        JSON.stringify(
          name === "first" ? first : readSiteFile(name as SiteFileName),
        ),
      );
    };
    const stage = await loadFirstStage(fakeFetch);
    expect(stage.regions).toEqual(first);
    expect(asked.sort()).toEqual(
      ["first", "hexes", "terrain", "map", "points", "badges", "yields"]
        .map((n) => `/data/${n}.v1.json`)
        .sort(),
    );
    asked.length = 0;
    const data = await loadRest(stage, fakeFetch);
    expect(asked.sort()).toEqual(
      ["regions", "national", "sources"]
        .map((n) => `/data/${n}.v1.json`)
        .sort(),
    );
    expect(data.hexes.count).toBe(12064);
    expect(data.regions.regions).toHaveLength(340);
    expect(Object.keys(data).sort()).toEqual([...SITE_FILES].sort());
  });

  it("names the file when a fetch fails", async () => {
    const fakeFetch = async (url: string) => {
      const name = url.replace("/data/", "").replace(".v1.json", "");
      if (name === "points") return new Response("", { status: 404 });
      return new Response(
        JSON.stringify(
          name === "first"
            ? { version: 1, count: 0, regions: [] }
            : readSiteFile(name as SiteFileName),
        ),
      );
    };
    await expect(loadFirstStage(fakeFetch)).rejects.toThrow("points.v1.json");
  });
});

// PHASES 6.3a-2, ruling 2: the first stage takes up the early requests the page's inline script
// started (ruling 1), each once, and falls back to `fetch`.
describe("6.3a-2 row 2: taking up the early requests", () => {
  const URL_FIRST = "/data/first.v1.json";

  it("returns the waiting promise and removes it; asked again, it calls fetch", async () => {
    const early = new Response("early");
    const waiting = Promise.resolve(early);
    const record: Record<string, Promise<Response>> = { [URL_FIRST]: waiting };
    const fetched: string[] = [];
    const fakeFetch = async (url: string) => {
      fetched.push(url);
      return new Response("fetched");
    };
    const taken = takeEarly(URL_FIRST, record, fakeFetch);
    expect(taken).toBe(waiting);
    expect(URL_FIRST in record).toBe(false);
    expect(fetched).toEqual([]);
    const again = await takeEarly(URL_FIRST, record, fakeFetch);
    expect(await again.text()).toBe("fetched");
    expect(fetched).toEqual([URL_FIRST]);
  });

  it("calls fetch with no record", async () => {
    const fetched: string[] = [];
    const fakeFetch = async (url: string) => {
      fetched.push(url);
      return new Response("fetched");
    };
    await takeEarly(URL_FIRST, undefined, fakeFetch);
    expect(fetched).toEqual([URL_FIRST]);
  });

  it("a rejected early promise is a DataError that could not be fetched", async () => {
    const rejected = Promise.reject(new TypeError("Failed to fetch"));
    rejected.catch(() => {});
    const record: Record<string, Promise<Response>> = { [URL_FIRST]: rejected };
    // A fetch of its own would succeed: the failure is the early request's.
    const fakeFetch = async (url: string) => {
      const name = url.replace("/data/", "").replace(".v1.json", "");
      return new Response(
        JSON.stringify(
          name === "first"
            ? { version: 1, count: 0, regions: [] }
            : readSiteFile(name as SiteFileName),
        ),
      );
    };
    const failure = loadFirstStage((url) => takeEarly(url, record, fakeFetch));
    await expect(failure).rejects.toBeInstanceOf(DataError);
    await expect(failure).rejects.toThrow(
      "first.v1.json: could not be fetched",
    );
    expect(URL_FIRST in record).toBe(false);
  });
});
