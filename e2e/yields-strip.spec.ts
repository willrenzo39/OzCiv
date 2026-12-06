// Session 6.3a-4, acceptance row 1, on the built site (PHASES §8, "The yields strip, lined up").
// It compares where boxes start, never a size, so it holds in any font (shared ruling 3). It reads
// the cells of the first row only: in a wider font the six may take two rows (6.1a, ruling 3).
import { expect, test } from "@playwright/test";
import { mapRoot } from "./map-helpers";

const PARTS = ["icon", "name", "number", "pips", "figure"] as const;

test.describe("6.3a-4 row 1", () => {
  for (const path of ["/r/sydney-inner-city", "/r/christmas-island"]) {
    test(`the parts of the strip's first row line up on ${path}`, async ({
      page,
    }) => {
      await page.goto(path);
      // 15 s, as openMap: headless Chromium sometimes holds a page's first frame for about 4.9 s.
      await expect(mapRoot(page)).toHaveAttribute("data-ready", "true", {
        timeout: 15_000,
      });
      const strip = page.getByTestId("panel").locator(".sheet-yields");
      await expect(strip).toBeAttached();
      const cells = await strip.evaluate((el) =>
        Array.from(el.children, (cell) => {
          const [icon, name, number, pips, figure] = Array.from(cell.children);
          const top = (e: Element | undefined | null) =>
            e ? e.getBoundingClientRect().top : NaN;
          return {
            top: top(cell),
            icon: top(icon),
            name: top(name),
            number: top(number),
            pips: top(pips),
            figure: top(figure?.firstElementChild),
          };
        }),
      );
      expect(cells.length, "cells in the strip").toBeGreaterThanOrEqual(2);
      const row = cells.filter((c) => Math.abs(c.top - cells[0].top) <= 0.5);
      expect(row.length).toBeGreaterThanOrEqual(2);
      for (const part of PARTS) {
        const starts = row.map((c) => c[part]);
        for (const s of starts) expect(Number.isFinite(s)).toBe(true);
        expect(
          Math.max(...starts) - Math.min(...starts),
          `${part} starts: ${starts.join(", ")}`,
        ).toBeLessThanOrEqual(0.5);
      }
    });
  }
});
