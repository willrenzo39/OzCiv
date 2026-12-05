// Session 6.1b, rulings 5 and 6 (acceptance row 6): a negative half rounds as a positive one does,
// and a figure below zero is written with the minus sign U+2212, never with a hyphen.
import { describe, expect, it } from "vitest";
import { formatAs, formatValue, roundHalfUp } from "./format";

const MINUS = "−";

describe("ruling 5: roundHalfUp rounds a half away from zero", () => {
  it.each([
    [-2.5, 0, -3],
    [-0.25, 1, -0.3],
    [2.5, 0, 3],
    [-2.5e-7, 7, -3e-7],
    [2.5e-7, 7, 3e-7],
    [-1.5, 0, -2],
    [-2.675, 2, -2.68],
  ])("roundHalfUp(%d, %d) is %d", (value, decimals, rounded) => {
    expect(roundHalfUp(value, decimals)).toBe(rounded);
  });

  it("does not round a negative that is not on a half away from zero", () => {
    expect(roundHalfUp(-2.4, 0)).toBe(-2);
    expect(roundHalfUp(-2.6, 0)).toBe(-3);
    expect(roundHalfUp(-2.4e-7, 7)).toBe(-2e-7);
  });
});

describe("ruling 6: a figure below zero starts with U+2212 and holds no hyphen", () => {
  it.each([
    ["whole", -1234.5, `${MINUS}1,235`],
    ["one", -2.25, `${MINUS}2.3`],
    ["two", -0.125, `${MINUS}0.13`],
    ["megawatts", -1500, `${MINUS}1,500 MW`],
    ["pct1", -0.0255, `${MINUS}2.6%`],
    ["times", -1.25, `${MINUS}1.3×`],
    ["dollars", -1682.4, `${MINUS}$1,682`],
    ["money", -1682.4, `${MINUS}$1,682`],
  ] as const)("formatAs %s", (format, value, text) => {
    const out = formatAs(value, format);
    expect(out).toBe(text);
    expect(out.startsWith(MINUS)).toBe(true);
    expect(out).not.toContain("-");
  });

  it.each([
    ["count", -1234.5, `${MINUS}1,235`],
    ["rank", -2.5, `${MINUS}3`],
    ["times", -12.25, `${MINUS}12.3×`],
    ["pct", -0.0773728, `${MINUS}7.7%`],
    ["dollars", -1682.4, `${MINUS}$1,682`],
  ] as const)("formatValue %s", (format, value, text) => {
    const out = formatValue(value, format);
    expect(out).toBe(text);
    expect(out.startsWith(MINUS)).toBe(true);
    expect(out).not.toContain("-");
  });

  it("a negative that rounds to zero has no sign", () => {
    expect(formatAs(-0.004, "one")).toBe("0.0");
    expect(formatAs(-0.4, "whole")).toBe("0");
    expect(formatAs(-0.004, "two")).toBe("0.00");
    expect(formatAs(-0.0004, "pct1")).toBe("0.0%");
    expect(formatAs(-0.04, "times")).toBe("0.0×");
    expect(formatAs(-0.4, "dollars")).toBe("$0");
    expect(formatValue(-0.4, "count")).toBe("0");
    expect(formatValue(-0.4, "rank")).toBe("0");
    expect(formatValue(-0.0004, "pct")).toBe("0.0%");
    expect(formatValue(-0.4, "dollars")).toBe("$0");
  });

  it("a negative money is not scaled to millions or billions", () => {
    expect(formatAs(-1.5e6, "money")).toBe(`${MINUS}$1,500,000`);
  });

  it("density of a negative of 1 or more", () => {
    expect(formatAs(-150.5, "density")).toBe(`${MINUS}151`);
  });

  it("signed_pct1 is as it was", () => {
    expect(formatAs(-0.0255, "signed_pct1")).toBe(`${MINUS}2.6%`);
    expect(formatAs(0.0255, "signed_pct1")).toBe("+2.6%");
    expect(formatAs(-0.0004, "signed_pct1")).toBe("0.0%");
  });
});
