// PHASES 6.1d: the first file (ruling 3, acceptance row 3), the two loader functions' checks
// (ruling 4) and the first stage's type (ruling 9).
import { describe, expect, it } from "vitest";
import {
  DataError,
  firstFile,
  loadFirstStage,
  loadRest,
  type FirstStage,
  type RegionsFile,
  type SiteData,
  type SiteFileName,
} from "./data";
import { readSiteFile, siteData } from "../test/site-files";

const FIRST_STAGE = [
  "first",
  "hexes",
  "terrain",
  "map",
  "points",
  "badges",
  "yields",
];

describe("acceptance row 3: the first file", () => {
  const regions = readSiteFile("regions") as RegionsFile;
  const first = firstFile(regions);

  it("has version 1, the regions' count and 340 regions in their order", () => {
    expect(first.version).toBe(1);
    expect(first.count).toBe(regions.count);
    expect(first.regions).toHaveLength(340);
    expect(first.regions.map((r) => r.code)).toEqual(
      regions.regions.map((r) => r.code),
    );
  });

  it("holds each region without flags, aka, topIndustries and wonders, and with population alone", () => {
    regions.regions.forEach((region, i) => {
      const { flags, aka, topIndustries, wonders, ...rest } = region;
      void flags;
      void aka;
      void topIndustries;
      void wonders;
      expect(first.regions[i]).toStrictEqual({
        ...rest,
        metrics: { population: region.metrics.population },
      });
    });
  });

  it("holds the same object once written as JSON and read back", () => {
    expect(JSON.parse(JSON.stringify(first))).toStrictEqual(first);
  });

  it("does not change regions.v1.json", () => {
    const before = JSON.stringify(regions);
    firstFile(regions);
    expect(JSON.stringify(regions)).toBe(before);
  });
});

/** A fake fetch over the committed files and a first file made from them; `fail` names a file. */
function fakeFetch(fail?: { file: string; response?: Response }) {
  const asked: string[] = [];
  const fetchFn = async (url: string) => {
    asked.push(url);
    const name = url.replace("/data/", "").replace(".v1.json", "");
    if (fail && `${name}.v1.json` === fail.file) {
      if (fail.response) return fail.response;
      throw new TypeError("Failed to fetch");
    }
    const body =
      name === "first"
        ? firstFile(readSiteFile("regions") as RegionsFile)
        : readSiteFile(name as SiteFileName);
    return new Response(JSON.stringify(body));
  };
  return { asked, fetchFn };
}

describe("ruling 4: the two loader functions", () => {
  it("resolves the first stage with the first file under `regions`", async () => {
    const { fetchFn } = fakeFetch();
    const stage = await loadFirstStage(fetchFn);
    expect(stage.regions.regions).toHaveLength(340);
    expect(stage.regions.regions[0]).not.toHaveProperty("flags");
    expect(Object.keys(stage).sort()).toEqual(
      [
        "regions",
        "hexes",
        "terrain",
        "map",
        "points",
        "badges",
        "yields",
      ].sort(),
    );
  });

  it("asks the rest only for regions, national and sources, and keeps the first stage's six", async () => {
    const { fetchFn, asked } = fakeFetch();
    const stage = await loadFirstStage(fetchFn);
    asked.length = 0;
    const data = await loadRest(stage, fetchFn);
    expect(asked.sort()).toEqual([
      "/data/national.v1.json",
      "/data/regions.v1.json",
      "/data/sources.v1.json",
    ]);
    expect(data.hexes).toBe(stage.hexes);
    expect(data.yields).toBe(stage.yields);
    expect(data.regions.regions[0]).toHaveProperty("flags");
    expect(data.national.metrics.length).toBeGreaterThan(0);
  });

  it.each(FIRST_STAGE)(
    "rejects the first stage with a DataError naming %s.v1.json when it cannot be fetched",
    async (name) => {
      const { fetchFn } = fakeFetch({ file: `${name}.v1.json` });
      const loading = loadFirstStage(fetchFn);
      await expect(loading).rejects.toThrow(DataError);
      await expect(loadFirstStage(fetchFn)).rejects.toThrow(
        `${name}.v1.json: could not be fetched`,
      );
    },
  );

  it.each(["regions", "national", "sources"])(
    "rejects the rest with a DataError naming %s.v1.json when it cannot be fetched",
    async (name) => {
      const ok = fakeFetch();
      const stage = await loadFirstStage(ok.fetchFn);
      const { fetchFn } = fakeFetch({ file: `${name}.v1.json` });
      await expect(loadRest(stage, fetchFn)).rejects.toThrow(
        `${name}.v1.json: could not be fetched`,
      );
    },
  );

  it("refuses a first file with a version of 2, naming it", async () => {
    const { fetchFn } = fakeFetch({
      file: "first.v1.json",
      response: new Response(JSON.stringify({ version: 2, regions: [] })),
    });
    await expect(loadFirstStage(fetchFn)).rejects.toThrow("first.v1.json");
  });

  it("refuses a rest file that is not a JSON object, naming it", async () => {
    const stage = await loadFirstStage(fakeFetch().fetchFn);
    const { fetchFn } = fakeFetch({
      file: "national.v1.json",
      response: new Response("[]"),
    });
    await expect(loadRest(stage, fetchFn)).rejects.toThrow("national.v1.json");
  });

  it("refuses terrain.v1.json a hex short at the first stage, naming it", async () => {
    const terrain = readSiteFile("terrain") as { feature: number[] };
    terrain.feature.pop();
    const { fetchFn } = fakeFetch({
      file: "terrain.v1.json",
      response: new Response(JSON.stringify(terrain)),
    });
    await expect(loadFirstStage(fetchFn)).rejects.toThrow("terrain.v1.json");
  });

  it("refuses an HTTP error, naming the file and the status", async () => {
    const { fetchFn } = fakeFetch({
      file: "map.v1.json",
      response: new Response("", { status: 500 }),
    });
    await expect(loadFirstStage(fetchFn)).rejects.toThrow(
      "map.v1.json: HTTP 500",
    );
  });
});

describe("ruling 9: the compiler holds the first stage", () => {
  it("takes all nine site files as a first stage", () => {
    const all: SiteData = siteData();
    const stage: FirstStage = all;
    expect(stage.regions.regions).toHaveLength(340);
  });

  it("does not let a first-stage reader read what the first file lacks", () => {
    // Each line below must fail to compile (`npm run typecheck`); the test body never runs them.
    const readers = [
      // @ts-expect-error: national is not in the first stage.
      (s: FirstStage) => s.national,
      // @ts-expect-error: sources is not in the first stage.
      (s: FirstStage) => s.sources,
      // @ts-expect-error: a metric other than population.
      (s: FirstStage) => s.regions.regions[0].metrics.income,
      // @ts-expect-error: flags is not in the first file.
      (s: FirstStage) => s.regions.regions[0].flags,
      // @ts-expect-error: aka is not in the first file.
      (s: FirstStage) => s.regions.regions[0].aka,
      // @ts-expect-error: topIndustries is not in the first file.
      (s: FirstStage) => s.regions.regions[0].topIndustries,
      // @ts-expect-error: wonders is not in the first file.
      (s: FirstStage) => s.regions.regions[0].wonders,
      (s: FirstStage) => s.regions.regions[0].metrics.population,
    ];
    expect(readers).toHaveLength(8);
  });
});
