// review (5.2c security pass): a character the two font files do not hold would make next/og fetch a
// font from Google, or an emoji from a CDN, during the build. The card checks its text first and stops.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { cmapCodePoints, missingGlyphs } from "./glyphs";

const fonts = join(process.cwd(), "src", "assets", "fonts");
const regular = cmapCodePoints(
  readFileSync(join(fonts, "RobotoCondensed-Regular.ttf")),
);
const bold = cmapCodePoints(
  readFileSync(join(fonts, "RobotoCondensed-Bold.ttf")),
);

describe("review: the card's text is in the font files", () => {
  it("reads the character map of each file", () => {
    for (const set of [regular, bold]) {
      for (const ch of "AZaz09 ,.·–—’×$%")
        expect(set.has(ch.codePointAt(0)!)).toBe(true);
      expect(set.has("漢".codePointAt(0)!)).toBe(false);
      expect(set.has("🙂".codePointAt(0)!)).toBe(false);
    }
  });

  it("names the characters neither file holds", () => {
    expect(
      missingGlyphs(["Sydney Inner City", "×2.6"], [regular, bold]),
    ).toEqual([]);
    expect(missingGlyphs(["Café 漢", "a 🙂 b"], [regular, bold])).toEqual([
      "漢",
      "🙂",
    ]);
  });
});
