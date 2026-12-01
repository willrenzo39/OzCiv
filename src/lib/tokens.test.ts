import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { FONTS, MAP, MOTION, UI } from "./tokens";

// Shared ruling 7: the HTML controls take their colours from CSS variables in globals.css,
// under DESIGN.md's names, and they must be the same values as tokens.ts.
const css = readFileSync(
  join(process.cwd(), "src", "app", "globals.css"),
  "utf8",
);
const root = /:root\s*\{([^}]*)\}/.exec(css)?.[1] ?? "";
/** Prettier respaces CSS values ("rgba(245, 238, 221, 0.28)"): compare them with spacing and leading zeros taken out. */
const norm = (v: string) =>
  v
    .replace(/\s+/g, " ")
    .replace(/\s*,\s*/g, ",")
    .replace(/([,(])0\./g, "$1.")
    .trim();
const vars = new Map(
  [...root.matchAll(/--([a-z-]+):\s*([^;]+);/g)].map((m) => [m[1], norm(m[2])]),
);
const kebab = (name: string) =>
  name.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);

describe("the CSS variables of globals.css", () => {
  it("carry every interface colour of DESIGN.md §2.3, as in tokens.ts", () => {
    for (const [name, value] of Object.entries(UI))
      expect([kebab(name), vars.get(kebab(name))]).toEqual([
        kebab(name),
        norm(value),
      ]);
  });

  it("carry the sea behind the map, the two type stacks and the motion of §2.7", () => {
    expect(vars.get("sea")).toBe(MAP.sea);
    expect(vars.get("font-display")).toBe(norm(FONTS.display));
    expect(vars.get("font-text")).toBe(norm(FONTS.text));
    expect(vars.get("ease")).toBe(norm(MOTION.ease));
    expect(vars.get("zoom-step")).toBe(`${MOTION.zoomStep}ms`);
    expect(vars.get("sheet")).toBe(`${MOTION.sheet}ms`);
  });

  it("has one look: no dark-scheme block, and the placeholder palette is gone", () => {
    expect(css).not.toMatch(/prefers-color-scheme/);
    expect(vars.has("background")).toBe(false);
    expect(vars.has("foreground")).toBe(false);
  });

  it("sets every duration to 0 under prefers-reduced-motion", () => {
    const reduced =
      /prefers-reduced-motion:\s*reduce\)\s*\{([\s\S]*?)\n\}/.exec(css)?.[1] ??
      "";
    for (const name of ["sheet", "rise", "layer", "zoom-step", "fly"])
      expect(reduced).toMatch(new RegExp(`--${name}:\\s*0ms`));
  });
});
