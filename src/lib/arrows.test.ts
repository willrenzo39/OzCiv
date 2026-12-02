// Session 5.1d, ruling 5: which region an arrow key moves to, on the committed site files.
import { describe, expect, it } from "vitest";
import { arrowTarget, nearestRegionTo, type ArrowKey } from "./arrows";
import { hexCentre } from "./hex";
import { siteData } from "../test/site-files";

const data = siteData();
const regions = data.regions.regions;
const at = (code: string) => regions.findIndex((r) => r.code === code);
const go = (code: string, key: ArrowKey) => {
  const i = arrowTarget(data, at(code), key);
  return i < 0 ? null : regions[i].code;
};

describe("acceptance row 3: arrows", () => {
  it("from Sydney Inner City", () => {
    expect(go("11703", "ArrowRight")).toBe("10803");
    expect(go("11703", "ArrowLeft")).toBe("11702");
    expect(go("11703", "ArrowUp")).toBe("12002");
    expect(go("11703", "ArrowDown")).toBe("11802");
  });
  it("from Christmas Island north is nothing", () => {
    expect(go("90101", "ArrowUp")).toBeNull();
  });
  it("from Sydney Inner City arrow moves reach all 340 regions", () => {
    const keys: ArrowKey[] = [
      "ArrowRight",
      "ArrowLeft",
      "ArrowUp",
      "ArrowDown",
    ];
    const seen = new Set([at("11703")]);
    const queue = [at("11703")];
    while (queue.length) {
      const i = queue.shift()!;
      for (const k of keys) {
        const j = arrowTarget(data, i, k);
        if (j >= 0 && !seen.has(j)) {
          seen.add(j);
          queue.push(j);
        }
      }
    }
    expect(seen.size).toBe(340);
  });
});

describe("with nothing selected", () => {
  it("picks the region whose seat hex centre is nearest a map point", () => {
    const seat = regions[at("11703")].seatHex;
    const c = hexCentre(data.hexes.q[seat], data.hexes.r[seat]);
    expect(regions[nearestRegionTo(data, c)].code).toBe("11703");
  });
});
