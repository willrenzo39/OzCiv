import { describe, expect, it } from "vitest";
import { formatValue, roundHalfUp } from "./format";

describe("acceptance row 13: formats", () => {
  it.each([
    [1682, "dollars", "$1,682"],
    [0.0773728, "pct", "7.7%"],
    [49.5069, "rank", "50"],
    [12.2291, "times", "12.2×"],
    [0.25, "pct", "25.0%"],
    [12.25, "times", "12.3×"],
    [2.5, "count", "3"],
    [1234567, "count", "1,234,567"],
  ] as const)("%d as %s is %s", (value, format, text) => {
    expect(formatValue(value, format)).toBe(text);
  });

  it("rounds half up, not to even", () => {
    expect(formatValue(0.5, "count")).toBe("1");
    expect(formatValue(1.5, "count")).toBe("2");
    expect(formatValue(899.5, "dollars")).toBe("$900");
    expect(formatValue(0.1235, "pct")).toBe("12.4%"); // 12.35 in floating point is 12.349999…
    expect(formatValue(1.005, "times")).toBe("1.0×");
    expect(roundHalfUp(2.675, 2)).toBe(2.68);
  });

  it("writes thousands separators on dollars and counts", () => {
    expect(formatValue(3272, "dollars")).toBe("$3,272");
    expect(formatValue(999, "dollars")).toBe("$999");
    expect(formatValue(1000000, "count")).toBe("1,000,000");
    expect(formatValue(0, "count")).toBe("0");
  });
});
