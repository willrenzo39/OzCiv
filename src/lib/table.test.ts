// Session 5.2b, ruling 2: the table of all regions, on the committed site files.
import { describe, expect, it } from "vitest";
import { panelModel } from "./panel";
import { regionsTable, sortedRows } from "./table";
import { siteData } from "../test/site-files";

const data = siteData();
const table = regionsTable(data);
const col = (id: string) => {
  const i = table.columns.findIndex((c) => c.id === id);
  if (i < 0) throw new Error(`no column ${id}`);
  return i;
};
const rowOf = (code: string) => {
  const row = table.rows.find((r) => r.code === code);
  if (!row) throw new Error(`no row ${code}`);
  return row;
};
/** The first item that passes, or a thrown error naming what was looked for. */
function found<T>(items: T[], test: (t: T) => boolean, what: string): T {
  const item = items.find(test);
  if (item === undefined) throw new Error(`no ${what}`);
  return item;
}
const regionOf = (code: string) =>
  found(data.regions.regions, (r) => r.code === code, `region ${code}`);
const names = (order: number[]) =>
  order.map((i) => table.rows[i].cells[0].text);

describe("acceptance row 1", () => {
  it("has 340 rows and 36 columns, in ruling 2's order", () => {
    expect(table.rows).toHaveLength(340);
    expect(table.columns).toHaveLength(36);
    expect(table.columns.slice(0, 9).map((c) => c.label)).toEqual([
      "Region",
      "State",
      "Badge",
      "Gold",
      "Food",
      "Production",
      "Science",
      "Housing",
      "Hazard",
    ]);
    const panelIds = panelModel(data, 0)
      .groups.flatMap((g) => g.rows)
      .filter((r) => r.kind === "metric")
      .map((r) => r.id);
    expect(panelIds).toHaveLength(27);
    expect(table.columns.slice(9).map((c) => c.id)).toEqual(panelIds);
    for (const row of table.rows) expect(row.cells).toHaveLength(36);
  });

  it("starts Sydney Inner City's row as the ticket says", () => {
    expect(
      rowOf("11703")
        .cells.slice(0, 14)
        .map((c) => c.text),
    ).toEqual([
      "Sydney Inner City",
      "NSW",
      "Finance District",
      "9",
      "1",
      "1",
      "10",
      "10",
      "1",
      "248,588",
      "+6.2%",
      "9,917",
      "34",
      "$2,222",
    ]);
  });

  it("reads 'no data' for Christmas Island's price to income, and has no indigenous_share", () => {
    expect(rowOf("90101").cells[col("price_to_income")].text).toBe("no data");
    expect(table.columns.some((c) => c.id === "indigenous_share")).toBe(false);
  });

  it("holds the panel's own text in every metric cell", () => {
    data.regions.regions.forEach((region, i) => {
      const rows = panelModel(data, i).groups.flatMap((g) => g.rows);
      const row = rowOf(region.code);
      for (const c of table.columns.slice(9)) {
        const panelRow = found(rows, (r) => r.id === c.id, `row ${c.id}`);
        expect(row.cells[col(c.id)].text).toBe(panelRow.value);
      }
    });
  });

  it("gives a metric column its label, period and source note, without the link words", () => {
    const c = table.columns[col("population")];
    const meta = found(
      data.national.metrics,
      (m) => m.id === "population",
      "metric population",
    );
    expect(c.label).toBe(meta.label);
    expect(c.period).toBe(meta.period);
    expect(c.note.length).toBeGreaterThan(0);
    expect(c.note.join(" ")).not.toContain("Open in Data & Sources");
  });

  it("writes 'Other Territories' for OT, and 'no data' for a yield with no value", () => {
    const ot = found(
      table.rows,
      (r) => regionOf(r.code).state === "OT",
      "OT row",
    );
    expect(ot.cells[1].text).toBe("Other Territories");
    const missing = data.regions.regions.find((r) =>
      Object.values(r.yields).some((v) => typeof v !== "number"),
    );
    if (missing) {
      const row = rowOf(missing.code);
      const ids = data.yields.yields.map((y) => y.id);
      ids.forEach((id, k) => {
        if (typeof missing.yields[id] !== "number")
          expect(row.cells[3 + k].text).toBe("no data");
      });
    }
  });

  it("opens sorted by Region, A to Z", () => {
    expect(table.rows[0].cells[0].text).toBe("Adelaide City");
    const sorted = [...table.rows].sort((a, b) =>
      a.cells[0].text.localeCompare(b.cells[0].text, "en"),
    );
    expect(table.rows.map((r) => r.code)).toEqual(sorted.map((r) => r.code));
  });
});

describe("sorting (ruling 2; acceptance row 3's orders)", () => {
  it("sorts a number column largest first, then reversed", () => {
    const pop = col("population");
    const down = sortedRows(table, pop, "descending");
    expect(table.rows[down[0]].code).toBe("21305");
    expect(table.rows[down[0]].cells[pop].text).toBe("352,795");
    const up = sortedRows(table, pop, "ascending");
    expect(table.rows[up[0]].code).toBe("10702");
    expect(table.rows[up[0]].cells[pop].text).toBe("5");
  });

  it("puts the 'no data' cells last both ways, in Region order", () => {
    const price = col("median_house_price");
    const down = sortedRows(table, price, "descending");
    const up = sortedRows(table, price, "ascending");
    expect(table.rows[down[0]].code).toBe("11801");
    expect(table.rows[down[0]].cells[price].text).toBe("$4,400,000");
    expect(table.rows[up[0]].code).toBe("31503");
    expect(table.rows[up[0]].cells[price].text).toBe("$176,500");
    for (const order of [down, up]) {
      const tail = order.slice(-9);
      expect(tail.every((i) => table.rows[i].cells[price].sort === null)).toBe(
        true,
      );
      const tailNames = names(tail);
      expect(tailNames).toEqual(
        [...tailNames].sort((a, b) => a.localeCompare(b, "en")),
      );
    }
    expect(table.rows.filter((r) => r.cells[price].sort === null)).toHaveLength(
      9,
    );
  });

  it("sorts by value, not text", () => {
    const price = col("median_house_price");
    const down = sortedRows(table, price, "descending").filter(
      (i) => table.rows[i].cells[price].sort !== null,
    );
    const values = down.map((i) => table.rows[i].cells[price].sort as number);
    expect(values).toEqual([...values].sort((a, b) => b - a));
  });

  it("sorts by the site file's own value, not the rounded text (Fable's clarification)", () => {
    for (const c of table.columns.slice(9)) {
      const i = col(c.id);
      for (const row of table.rows) {
        const region = regionOf(row.code);
        const v = region.metrics[c.id];
        expect(row.cells[i].sort).toBe(typeof v === "number" ? v : null);
      }
    }
    // Two cells with the same text and different values sort by the values.
    const i = col("density");
    const seen = new Map<string, number>();
    let pair: [number, number] | null = null;
    table.rows.forEach((row, k) => {
      const other = seen.get(row.cells[i].text);
      if (
        other !== undefined &&
        !pair &&
        row.cells[i].sort !== table.rows[other].cells[i].sort
      )
        pair = [other, k];
      seen.set(row.cells[i].text, k);
    });
    expect(pair).not.toBeNull();
    if (!pair) return;
    const [a, b]: [number, number] = pair;
    const order = sortedRows(table, i, "descending");
    const higher =
      (table.rows[a].cells[i].sort as number) >
      (table.rows[b].cells[i].sort as number)
        ? a
        : b;
    const lower = higher === a ? b : a;
    expect(order.indexOf(higher)).toBeLessThan(order.indexOf(lower));
  });

  it("keeps ties in Region order, A to Z, in both directions", () => {
    const hazard = col("hazard");
    for (const dir of ["ascending", "descending"] as const) {
      const order = sortedRows(table, hazard, dir);
      for (let k = 1; k < order.length; k++) {
        const a = table.rows[order[k - 1]];
        const b = table.rows[order[k]];
        if (a.cells[hazard].sort === b.cells[hazard].sort)
          expect(order[k - 1]).toBeLessThan(order[k]);
      }
    }
  });

  it("sorts Region Z to A when reversed", () => {
    const order = sortedRows(table, 0, "descending");
    expect(table.rows[order[0]].cells[0].text).toBe("Young - Yass");
    expect(table.rows[order[339]].code).toBe("40101");
  });
});

// Session 5.3a, ruling 9: a yield's column has a note, and no period under its heading.
describe("5.3a: the yields' columns", () => {
  it("each yield's note is its figure line, then its sources, table and counted lines", () => {
    const first = panelModel(data, 0).yields.strip;
    for (const y of first) {
      const c = table.columns[col(y.id)];
      expect(c.period).toBeNull();
      expect(c.note).toEqual([
        ...y.source.figures,
        ...y.source.sources,
        ...(y.source.table ? [y.source.table] : []),
        ...(y.source.counted ? [y.source.counted] : []),
      ]);
    }
    expect(table.columns[col("gold")].note).toEqual([
      "Median weekly household income, August 2021.",
      "Australian Bureau of Statistics: Census of Population and Housing 2021, General Community Profile. Terms: CC BY 4.0.",
      "Table or measure: G02.",
      "Counted where people live.",
    ]);
  });

  it("33 columns have a note: the six yields, then the 27 figures", () => {
    const noted = table.columns.filter((c) => c.note.length > 0);
    expect(noted).toHaveLength(33);
    expect(noted.slice(0, 6).map((c) => c.label)).toEqual([
      "Gold",
      "Food",
      "Production",
      "Science",
      "Housing",
      "Hazard",
    ]);
  });
});
