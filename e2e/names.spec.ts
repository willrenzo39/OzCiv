// Session 4.2c's acceptance row 8, on the built site, on the desktop and phone projects.
import { expect, test, type Page } from "@playwright/test";
import { bandsOf, mapRoot, openMap, viewport } from "./map-helpers";

const AT = "?v=63.00,136.83,62.0";

/** The base and names canvases' transforms, and whether the names canvas has anything on it. */
function canvases(page: Page) {
  return mapRoot(page).evaluate(async (root) => {
    await new Promise((r) => requestAnimationFrame(() => r(null)));
    const all = [...root.querySelectorAll("canvas")];
    const names = root.querySelector<HTMLCanvasElement>(
      '[data-testid="names"]',
    )!;
    const ctx = names.getContext("2d")!;
    const px = ctx.getImageData(0, 0, names.width, names.height).data;
    let inked = 0;
    for (let i = 3; i < px.length; i += 4) if (px[i] > 0) inked++;
    return {
      count: all.length,
      namesOnTop: all[all.length - 1] === names,
      base: all[0].style.transform,
      names: names.style.transform,
      inked,
    };
  });
}

test.describe("acceptance row 8: on the page", () => {
  test("names and markers change the picture at the city tier, and names=0 switches them off", async ({
    page,
  }) => {
    const map = await openMap(page, AT);
    await expect(map).toHaveAttribute("data-tier", "city");
    const withNames = await map.screenshot();

    await openMap(page, `${AT}&names=0`);
    await expect(map).toHaveAttribute("data-tier", "city");
    const without = await map.screenshot();
    expect(withNames.equals(without)).toBe(false);
  });

  test("the names canvas is above the overlay, so the selection outline sits under the names", async ({
    page,
  }) => {
    await openMap(page, `${AT}&r=11703`);
    const c = await canvases(page);
    expect(c.count).toBe(3);
    expect(c.namesOnTop).toBe(true);
    expect(c.inked).toBeGreaterThan(0);
  });

  test("names move and scale with the base during a gesture, and do not vanish", async ({
    page,
  }) => {
    await openMap(page, AT);
    const rest = await canvases(page);
    expect(rest.names).toBe(rest.base);
    const vp = await viewport(page);
    const mid = { x: vp.x + vp.width / 2, y: vp.y + vp.height / 2 };
    await page.mouse.move(mid.x, mid.y);
    await page.mouse.down();
    await page.mouse.move(mid.x - 40, mid.y - 30, { steps: 4 });
    const during = await canvases(page);
    await page.mouse.up();
    expect(during.base).not.toBe(rest.base);
    expect(during.names).toBe(during.base);
    expect(during.inked).toBe(rest.inked);
  });

  test("names=0 is read on load and not written back to the URL", async ({
    page,
  }) => {
    await openMap(page, `${AT}&names=0`);
    await page.keyboard.press("+");
    // The step to 93 is held at 90; once it settles the URL is rewritten. 5.1b (§7, shared ruling
    // 3): + zooms about the middle of the map area, which the phone's bands put 22 px below the
    // middle of the map element, so there cy moves by 22 ÷ 62 − 22 ÷ 90.
    const { top, bottom } = await bandsOf(page);
    const shift = (top - bottom) / 2;
    const cy = (136.83 + shift / 62 - shift / 90).toFixed(2);
    await expect
      .poll(() => page.evaluate(() => location.search))
      .toContain(`v=63.00,${cy},90.00`);
    expect(await page.evaluate(() => location.search)).not.toContain("names");
  });
});
