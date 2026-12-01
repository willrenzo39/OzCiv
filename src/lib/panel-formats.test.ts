// Session 5.1a, ruling 3: the panel's number formats.
import { describe, expect, it } from "vitest";
import { formatAs } from "./format";

describe("acceptance row 3", () => {
  it.each([
    [248588, "whole", "248,588"],
    [0.0619788, "signed_pct1", "+6.2%"],
    [-0.0895522, "signed_pct1", "−9.0%"],
    [336.163, "one", "336.2"],
    [4.09827, "two", "4.10"],
    [76895.7, "money", "$76,896"],
    [60268100, "money", "$60.3 million"],
    [2796106307, "money", "$2.8 billion"],
    [0, "megawatts", "0 MW"],
    [9917.42, "density", "9,917"],
    [0.0727032, "density", "0.073"],
    [0.00284911, "density", "0.0028"],
  ] as const)("%d as %s is %s", (value, format, text) => {
    expect(formatAs(value, format)).toBe(text);
  });

  it("writes the other formats and examples of ruling 3", () => {
    expect(formatAs(0.526, "pct1")).toBe("52.6%");
    expect(formatAs(2100000, "dollars")).toBe("$2,100,000");
    expect(formatAs(4058, "megawatts")).toBe("4,058 MW");
    expect(formatAs(1234.56, "one")).toBe("1,234.6");
    expect(formatAs(30.37, "times")).toBe("30.4×");
    expect(formatAs(12.34, "density")).toBe("12.3");
    expect(formatAs(0.0099, "density")).toBe("0.0099");
  });

  it("picks the unit by the rounded figure", () => {
    expect(formatAs(999_960_000, "money")).toBe("$1.0 billion");
    expect(formatAs(999_999.6, "money")).toBe("$1.0 million");
    expect(formatAs(99.96, "density")).toBe("100");
    expect(formatAs(0.9996, "density")).toBe("1.0");
  });

  it("rounds half up, not to even, and drops the sign of a zero", () => {
    expect(formatAs(0.5, "whole")).toBe("1");
    expect(formatAs(2.5, "whole")).toBe("3");
    expect(formatAs(0.125, "two")).toBe("0.13");
    expect(formatAs(0.00049, "signed_pct1")).toBe("0.0%");
    expect(formatAs(-0.0004, "signed_pct1")).toBe("0.0%");
    expect(formatAs(0.00051, "signed_pct1")).toBe("+0.1%");
    expect(formatAs(0.00285, "density")).toBe("0.0029");
  });
});
