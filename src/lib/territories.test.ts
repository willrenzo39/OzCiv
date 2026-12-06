// Session 6.3a-3, acceptance row 7 (the model's part), on the committed site files: the Other
// Territories have no declared-disaster count, and every standing on it is among 336 regions.
import { describe, expect, it } from "vitest";
import { panelModel, type PanelModel, type PanelRow } from "./panel";
import { sourcesModel } from "./receipts";
import { standing } from "./standing";
import { siteData } from "../test/site-files";

const data = siteData();
const at = (code: string) => {
  const i = data.regions.regions.findIndex((r) => r.code === code);
  if (i < 0) throw new Error(`no region ${code}`);
  return i;
};
const rowOf = (m: PanelModel, id: string): PanelRow => {
  const found = m.groups.flatMap((g) => g.rows).find((r) => r.id === id);
  if (!found) throw new Error(`no row ${id}`);
  return found;
};
const sentence = (code: string) =>
  standing(data, at(code), "declared_disasters")?.sentence;

describe("6.3a-3 row 7", () => {
  it("Christmas Island: no data, not published, no parts, no Hazard yield", () => {
    const christmas = panelModel(data, at("90101"));
    const declared = rowOf(christmas, "declared_disasters");
    expect(declared.value).toBe("no data");
    expect(declared.reason).toBe("not published for this region");
    expect(declared.parts).toBeNull();
    expect(declared.partsNote).toBeNull();
    const hazard = christmas.yields.strip.find((y) => y.id === "hazard")!;
    expect(hazard.number).toBe("–");
    expect(hazard.value).toBe("no data");
    expect(hazard.caption).toBe("declared disasters");
  });

  it("each of the four has no count", () => {
    for (const code of ["90101", "90102", "90103", "90104"]) {
      const m = panelModel(data, at(code));
      expect(rowOf(m, "declared_disasters").value, code).toBe("no data");
      expect(sentence(code), code).toBeUndefined();
    }
  });

  it("ruling 3's four standing sentences", () => {
    expect(sentence("11703")).toBe("equal lowest with 39 other regions");
    expect(sentence("20501")).toBe("the highest of 336 regions");
    expect(sentence("20604")).toBe("higher than 12% of 336 regions");
    expect(sentence("31901")).toBe("higher than 69% of 336 regions");
  });

  it("ruling 3's drawer line, for the source and for the mesh blocks", () => {
    const line =
      "Behind 6 of the map's figures. The least complete has a value for 336 of 340 regions.";
    const entries = sourcesModel(data);
    for (const id of ["b7-disaster-declarations", "a3-mesh-blocks"]) {
      expect(entries.find((e) => e.id === id)!.covers, id).toBe(line);
    }
  });
});
