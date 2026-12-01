// Session 5.1a, ruling 2: a region's standing on a metric, on the committed site files.
import { describe, expect, it } from "vitest";
import { standing } from "./standing";
import { siteData } from "../test/site-files";

const data = siteData();
const at = (code: string) => {
  const i = data.regions.regions.findIndex((r) => r.code === code);
  if (i < 0) throw new Error(`no region ${code}`);
  return i;
};
const of = (code: string, metric: string) => standing(data, at(code), metric);

describe("acceptance row 2", () => {
  it("Sydney Inner City's household income: 288 lower, 1 the same, 85%", () => {
    const s = of("11703", "median_household_income_weekly");
    expect(s).not.toBeNull();
    expect(s!.lower).toBe(288);
    expect(s!.same).toBe(1);
    expect(s!.total).toBe(340);
    expect(s!.sentence).toBe("higher than 85% of 340 regions");
    expect(s!.position.toFixed(2)).toBe("84.71");
  });

  it("Sydney Inner City's other standings", () => {
    expect(of("11703", "density")!.sentence).toBe("the highest of 340 regions");
    const mines = of("11703", "mines")!;
    expect(mines.sentence).toBe("equal lowest with 274 other regions");
    expect(mines.position).toBe(50);
    const disasters = of("11703", "declared_disasters")!;
    expect(disasters.sentence).toBe("equal lowest with 43 other regions");
    expect(disasters.position).toBe(0);
    expect(of("11703", "campuses_and_facilities")!.sentence).toBe(
      "equal highest with 2 other regions",
    );
    expect(of("11703", "businesses_per_1000")!.sentence).toBe(
      "higher than 99.1% of 335 regions",
    );
  });

  it("the second lowest is not the lowest; the median sits at the tick", () => {
    expect(of("10702", "density")!.sentence).toBe(
      "higher than 0.3% of 340 regions",
    );
    expect(
      of("20604", "median_household_income_weekly")!.position.toFixed(2),
    ).toBe("49.71");
    expect(of("10301", "median_age")!.position).toBe(50);
    expect(of("11302", "renewable_share")!.sentence).toBe(
      "higher than 63% of 121 regions",
    );
  });

  it("a missing value has no standing", () => {
    expect(of("90101", "price_to_income")).toBeNull();
  });
});
