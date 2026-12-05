// Session 6.3a-2's acceptance row 7 (ruling 4): on a coarse pointer the canvases' backing scale
// keeps the largest canvas within Safari's 16,777,216 pixels; on a fine pointer it is min(2, density)
// as before. Each context sets its own window, so the rows run on the desktop project only.
import { expect, test, type Page } from "@playwright/test";
import {
  data,
  hexUnder,
  isPhone,
  mapRoot,
  openMap,
  Pointer,
  settle,
} from "./map-helpers";

const LIMIT = 16_777_216;

/** Each canvas in the map element: its backing size and its CSS width. */
const canvases = (page: Page) =>
  mapRoot(page)
    .locator("canvas")
    .evaluateAll((els) =>
      els.map((el) => {
        const c = el as HTMLCanvasElement;
        return {
          width: c.width,
          height: c.height,
          cssWidth: parseFloat(getComputedStyle(c).width),
        };
      }),
    );

/** Every canvas within the limit, and the canvases' scales the same to within 0.01. */
async function expectWithin(page: Page, when: string) {
  const all = await canvases(page);
  expect(all.length, `${when}: canvases`).toBeGreaterThanOrEqual(3);
  for (const c of all)
    expect(
      c.width * c.height,
      `${when}: ${c.width} × ${c.height}`,
    ).toBeLessThanOrEqual(LIMIT);
  const ratios = all.map((c) => c.width / c.cssWidth);
  expect(
    Math.max(...ratios) - Math.min(...ratios),
    `${when}: the scales ${ratios.join(", ")}`,
  ).toBeLessThanOrEqual(0.01);
}

test.describe("6.3a-2 row 7: a large tablet", () => {
  test.use({
    viewport: { width: 1024, height: 1366 },
    deviceScaleFactor: 2,
    hasTouch: true,
  });

  test("the canvases fit, a tap selects, and a layer change keeps them", async ({
    page,
  }, info) => {
    test.skip(isPhone(info), "a context with its own window");
    await openMap(page);
    expect(
      await page.evaluate(() => matchMedia("(pointer: coarse)").matches),
      "the pointer is coarse",
    ).toBe(true);
    await expectWithin(page, "at load");

    // A tap on the land at the map's middle selects its region.
    const box = (await mapRoot(page).boundingBox())!;
    const at = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
    const hex = await hexUnder(page, at.x, at.y);
    expect(hex, "a hex under the middle").toBeGreaterThanOrEqual(0);
    const region = data.hexes.region[hex];
    expect(region, "the middle is a region's").toBeGreaterThanOrEqual(0);
    await new Pointer(page, true).click(at.x, at.y);
    await expect(mapRoot(page)).toHaveAttribute(
      "data-selected",
      data.regions.regions[region].code,
    );
    await settle(page);

    // A layer change (the second layer's number key, as its button's `aria-keyshortcuts` says): the
    // canvases just after it, the fading copy among them when it is already made (it takes the
    // base's size), and the canvases once the copy has gone.
    const layer = await mapRoot(page).getAttribute("data-layer");
    await page.keyboard.press("2");
    await expectWithin(page, "just after the change");
    await expect(mapRoot(page)).not.toHaveAttribute("data-layer", layer!);
    await settle(page);
    await expect(mapRoot(page).locator("canvas")).toHaveCount(3);
    await expectWithin(page, "after the fade");
  });
});

test.describe("6.3a-2 row 7: a desktop at double density", () => {
  test.use({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });

  test("the base canvas is twice its CSS width", async ({ page }, info) => {
    test.skip(isPhone(info), "a context with its own window");
    await openMap(page);
    expect(
      await page.evaluate(() => matchMedia("(pointer: coarse)").matches),
      "the pointer is fine",
    ).toBe(false);
    const base = await mapRoot(page)
      .locator("canvas[role=img]")
      .evaluate((el) => ({
        width: (el as HTMLCanvasElement).width,
        cssWidth: parseFloat(getComputedStyle(el).width),
      }));
    expect(base.width).toBe(Math.round(2 * base.cssWidth));
  });
});
