// Session 4.2c's acceptance row 7 (shared ruling 8): every symbol of design/icons.svg is in
// icons.ts, path for path.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { ICONS, SOLID_ICONS } from "./icons";

const svg = readFileSync(join(process.cwd(), "design", "icons.svg"), "utf8");
const symbols = [
  ...svg.matchAll(/<symbol id="([^"]+)"[^>]*>(.*?)<\/symbol>/g),
].map(([, id, body]) => ({
  id,
  paths: [...body.matchAll(/<path d="([^"]+)"\s*\/>/g)].map((m) => m[1]),
}));

describe("acceptance row 7: the icons", () => {
  it("has all 32 symbols of design/icons.svg, path for path, and no others", () => {
    expect(symbols).toHaveLength(32);
    for (const { id, paths } of symbols) {
      expect(paths, id).toHaveLength(1);
      expect(ICONS[id as keyof typeof ICONS], id).toBe(paths[0]);
    }
    expect(Object.keys(ICONS).sort()).toEqual(symbols.map((s) => s.id).sort());
  });

  it("fills wonder, power and fifo, and strokes the rest", () => {
    expect([...SOLID_ICONS].sort()).toEqual(["fifo", "power", "wonder"]);
  });
});
