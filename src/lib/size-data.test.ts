// PHASES 6.1d, ruling 1 and acceptance row 1: the gate on the data for first paint, on made-up sizes.
import { describe, expect, it } from "vitest";
import {
  DATA_LIMIT,
  dataReport,
  FIRST_STAGE,
  REST,
} from "../../tests/size-lib.mjs";
import * as site from "./data";

const files = (...bytes: number[]) =>
  bytes.map((b, i) => ({ name: `file${i}.v1.json`, bytes: b }));

describe("acceptance row 1: the data gate", () => {
  it("is 500 KB, 500,000 bytes", () => {
    expect(DATA_LIMIT).toBe(500_000);
  });

  it("passes a first stage of exactly 500,000 bytes", () => {
    const r = dataReport(files(300_000, 200_000), files(900_000));
    expect(r.firstStage).toBe(500_000);
    expect(r.pass).toBe(true);
  });

  it("fails a first stage of 500,001 bytes", () => {
    const r = dataReport(files(300_000, 200_001), files(1));
    expect(r.firstStage).toBe(500_001);
    expect(r.pass).toBe(false);
    expect(r.lines.join("\n")).toContain("Over the limit");
  });

  it("does not gate the rest: a large rest passes", () => {
    const r = dataReport(files(68_000), files(5_000_000));
    expect(r.pass).toBe(true);
    expect(r.total).toBe(5_068_000);
  });

  it("prints every file, the first stage's sum, the rest's and the total of all", () => {
    const r = dataReport(
      [
        { name: "first.v1.json", bytes: 20_565 },
        { name: "hexes.v1.json", bytes: 30_000 },
      ],
      [{ name: "regions.v1.json", bytes: 175_600 }],
    );
    const text = r.lines.join("\n");
    expect(text).toContain("first.v1.json");
    expect(text).toContain("hexes.v1.json");
    expect(text).toContain("regions.v1.json");
    expect(text).toContain("50.6 KB"); // the first stage
    expect(text).toContain("175.6 KB"); // the rest
    expect(text).toContain("226.2 KB"); // the ten
    expect(text).toContain("500.0 KB"); // the limit
  });
});

describe("L9: the size check's lists are the site's own", () => {
  it("the first list is data.ts's FIRST_STAGE", () => {
    expect(FIRST_STAGE).toEqual([...site.FIRST_STAGE]);
  });

  it('both together are "first" and every site file, none repeated', () => {
    expect([...FIRST_STAGE, ...REST].sort()).toEqual(
      ["first", ...site.SITE_FILES].sort(),
    );
  });
});
