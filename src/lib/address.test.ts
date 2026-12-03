// PHASES 5.2c, acceptance row 1: the whole address, path and query (ruling 2). The selected region
// is in the path, `/r/<slug>`; an `r=<code>` in the query is still read and wins over the path.
import { describe, expect, it } from "vitest";
import { siteData } from "../test/site-files";
import { DEFAULT_URL_STATE, parseAddress, writeAddress } from "./urlstate";

const data = siteData();
const regions = data.regions.regions;
const read = (pathname: string, search: string) =>
  parseAddress(pathname, search, regions);

describe("acceptance row 1: the address, written and read", () => {
  it("writes the selected region in the path and the rest as the query", () => {
    expect(
      writeAddress(
        { ...DEFAULT_URL_STATE, r: "11703", layer: "gold" },
        regions,
      ),
    ).toBe("/r/sydney-inner-city?layer=gold");
    expect(writeAddress({ ...DEFAULT_URL_STATE, layer: "gold" }, regions)).toBe(
      "/?layer=gold",
    );
    expect(
      writeAddress({ ...DEFAULT_URL_STATE, r: "11703", vs: "20604" }, regions),
    ).toBe("/r/sydney-inner-city?vs=20604");
    expect(writeAddress(DEFAULT_URL_STATE, regions)).toBe("/");
  });

  it("reads the region from the path, or from r=, which wins", () => {
    const fromPath = read("/r/sydney-inner-city", "?layer=gold");
    expect(fromPath.r).toBe("11703");
    expect(fromPath.layer).toBe("gold");
    expect(read("/", "?r=11703").r).toBe("11703");
    expect(read("/r/sydney-inner-city", "?r=20604").r).toBe("20604");
    expect(read("/r/no-such-place", "").r).toBeNull();
  });

  it("ignores an r= that names no region, and the path stands", () => {
    expect(read("/r/sydney-inner-city", "?r=99999").r).toBe("11703");
    expect(read("/r/sydney-inner-city", "?r=abc").r).toBe("11703");
    expect(read("/", "").r).toBeNull();
  });

  it("round-trips every region's address", () => {
    for (const region of regions) {
      const address = writeAddress(
        { ...DEFAULT_URL_STATE, r: region.code },
        regions,
      );
      expect(address).toBe(`/r/${region.slug}`);
      expect(read(address, "").r).toBe(region.code);
    }
  });
});
