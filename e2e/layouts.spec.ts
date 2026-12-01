// Session 4.2e's acceptance rows 1 to 3, on the built site. Row 1 (the smoke test, ruling 6) runs on
// the desktop and phone projects; rows 2 and 3 set the window's size themselves, so they run on the
// desktop project only. Row 4 is `npm run perf`, `npm run size` and `npm run shots`.
import { expect, test, type Page } from "@playwright/test";
import { hexCentre } from "../src/lib/hex";
import { nationalView, type Bands } from "../src/lib/view";
import {
  data,
  hexUnder,
  isPhone,
  mapRoot,
  mapState,
  openMap,
  Pointer,
  settle,
  viewText,
} from "./map-helpers";

const two = (n: number) => n.toFixed(2);

/** Ruling 4's bands, written out here rather than read from the code under test. */
const BANDS: Record<"desktop" | "compact" | "phone", Bands> = {
  desktop: { top: 0, right: 0, bottom: 0 },
  compact: { top: 48, right: 0, bottom: 52 },
  phone: { top: 96, right: 0, bottom: 52 },
};

const rail = (page: Page) => page.getByRole("navigation", { name: "Layers" });
const chips = (page: Page) => page.getByTestId("chips");
const legend = (page: Page) => page.getByRole("region", { name: "Legend" });
const pill = (page: Page) => page.getByTestId("pill");
const pillStrip = (page: Page) =>
  page.getByRole("button", { name: "Legend", exact: true });
const zoomIn = (page: Page) =>
  page.getByRole("button", { name: "Zoom in", exact: true });

/** The map element's box and the middle of its map area, in page pixels. */
async function area(page: Page, bands: Bands) {
  const box = (await mapRoot(page).boundingBox())!;
  return {
    box,
    mid: {
      x: box.x + box.width / 2,
      y: box.y + bands.top + (box.height - bands.top - bands.bottom) / 2,
    },
  };
}

test.describe("acceptance row 1: the smoke test", () => {
  test("load, pan, zoom, select a tile and switch layer, read through the attributes", async ({
    page,
  }, info) => {
    const phone = isPhone(info);
    const bands = phone ? BANDS.phone : BANDS.desktop;
    const pointer = new Pointer(page, phone);

    // Load: the national view of this layout's map area, on Terrain, nothing selected.
    const map = await openMap(page);
    await expect(map).toHaveAttribute("data-layer", "terrain");
    await expect(map).toHaveAttribute("data-selected", "");
    const { box, mid } = await area(page, bands);
    const windowWidth = page.viewportSize()!.width;
    const national = nationalView({
      width: box.width,
      height: box.height,
      bands,
      windowWidth,
    });
    expect(await viewText(page)).toEqual([
      two(national.s),
      two(national.cx),
      two(national.cy),
    ]);

    // Pan: a drag of 80 px to the left in the map area moves the middle east by 80 ÷ s.
    const before = await mapState(page);
    await pointer.drag(
      { x: mid.x + 40, y: mid.y },
      { x: mid.x - 40, y: mid.y },
    );
    await settle(page);
    const panned = await mapState(page);
    expect(panned.cx - before.cx).toBeCloseTo(80 / before.s, 1);

    // Zoom: the wheel on the desktop, two fingers on the phone, about the map area's middle.
    if (phone) await pointer.pinch(mid, 60, 180);
    else {
      await page.mouse.move(mid.x, mid.y);
      for (let i = 0; i < 4; i++) await page.mouse.wheel(0, -300);
    }
    await settle(page);
    const zoomed = await mapState(page);
    expect(zoomed.s).toBeGreaterThan(panned.s * 2);

    // Select: the land hex at the middle of the map area. Nothing else on the page takes the click.
    let at = mid;
    let hex = await hexUnder(page, at.x, at.y);
    if (hex < 0 || data.hexes.region[hex] < 0) {
      // Not land: the nearest land hex to the middle that is inside the map area.
      const vpBox = box;
      let best = Infinity;
      for (let id = 0; id < data.hexes.count; id++) {
        if (data.hexes.region[id] < 0) continue;
        const c = hexCentre(data.hexes.q[id], data.hexes.r[id]);
        const x = (c.x - zoomed.cx) * zoomed.s + vpBox.x + vpBox.width / 2;
        const y = (c.y - zoomed.cy) * zoomed.s + vpBox.y + vpBox.height / 2;
        const d = Math.hypot(x - mid.x, y - mid.y);
        if (d < best) {
          best = d;
          at = { x, y };
          hex = id;
        }
      }
    }
    const takenBy = await page.evaluate(
      ([x, y]) =>
        !!document.elementFromPoint(x, y)?.closest("[data-testid=map]"),
      [at.x, at.y],
    );
    expect(takenBy, "the map takes the click at the tile").toBe(true);
    await pointer.click(at.x, at.y);
    const code = data.regions.regions[data.hexes.region[hex]].code;
    await expect(map).toHaveAttribute("data-selected", code);

    // Switch layer: the rail on the desktop, the chips on the phone.
    const group = phone ? chips(page) : rail(page);
    await group.getByRole("radio", { name: "Gold", exact: true }).click();
    await expect(map).toHaveAttribute("data-layer", "gold");
    await expect(map).toHaveAttribute("data-selected", code);
  });
});

test.describe("acceptance row 2: the layouts", () => {
  test.skip(({ isMobile }) => isMobile, "sets the window's size itself");

  for (const [width, height, layout] of [
    [1280, 800, "desktop"],
    [1280, 500, "desktop"],
    [1279, 800, "compact"],
    [900, 800, "compact"],
    [900, 1400, "compact"],
    [899, 800, "phone"],
    [899, 1400, "phone"],
  ] as const) {
    test(`${width} × ${height} is the ${layout} layout, with its national view`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height });
      await openMap(page);
      if (layout === "desktop") {
        await expect(rail(page)).toBeVisible();
        await expect(legend(page)).toBeVisible();
        await expect(chips(page)).toBeHidden();
        await expect(pill(page)).toBeHidden();
        await expect(zoomIn(page)).toBeVisible();
      } else {
        await expect(rail(page)).toBeHidden();
        await expect(legend(page)).toBeHidden();
        await expect(chips(page)).toBeVisible();
        await expect(pill(page)).toBeVisible();
        if (layout === "compact") await expect(zoomIn(page)).toBeVisible();
        else await expect(zoomIn(page)).toBeHidden();
      }
      const box = (await mapRoot(page).boundingBox())!;
      // The map element: below the top bar except on a phone, right of the rail on the desktop.
      expect(box.y).toBe(layout === "phone" ? 0 : 52);
      expect(box.x).toBe(layout === "desktop" ? 172 : 0);
      const v = nationalView({
        width: box.width,
        height: box.height,
        bands: BANDS[layout],
        windowWidth: width,
      });
      expect(await viewText(page)).toEqual([two(v.s), two(v.cx), two(v.cy)]);
    });
  }
});

test("acceptance row 3: the pill and the chips", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop", "sets the window's size itself");
  await page.setViewportSize({ width: 1024, height: 768 });
  const map = await openMap(page);
  await chips(page).getByRole("radio", { name: "Gold", exact: true }).click();
  await expect(map).toHaveAttribute("data-layer", "gold");
  await expect(
    chips(page).getByRole("radio", { name: "Gold", exact: true }),
  ).toHaveAttribute("aria-checked", "true");

  // The strip shows Gold's ten ramp steps; tapping it opens the legend above the pill.
  await expect(pill(page).getByTestId("pill-step")).toHaveCount(10);
  await pillStrip(page).click();
  await expect(pillStrip(page)).toHaveAttribute("aria-expanded", "true");
  await expect(legend(page)).toBeVisible();
  await expect(legend(page).getByTestId("legend-median")).toHaveText("$1,682");
  const card = (await legend(page).boundingBox())!;
  const pillBox = (await pill(page).boundingBox())!;
  expect(card.y + card.height).toBeLessThanOrEqual(pillBox.y);

  // Esc closes it, and only it: a selected tile stays selected until the next Esc. Tapping the
  // strip again closes it too.
  await page.keyboard.press("Escape");
  await expect(legend(page)).toBeHidden();
  await openMap(page, "?layer=gold&r=11703");
  await pillStrip(page).click();
  await expect(legend(page)).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(legend(page)).toBeHidden();
  await expect(pillStrip(page)).toHaveAttribute("aria-expanded", "false");
  await expect(map).toHaveAttribute("data-selected", "11703");
  await page.keyboard.press("Escape");
  await expect(map).toHaveAttribute("data-selected", "");
  await pillStrip(page).click();
  await expect(legend(page)).toBeVisible();
  await pillStrip(page).click();
  await expect(legend(page)).toBeHidden();
});

test("ruling 2: the pill's strip is the six class fills on Terrain and the 19 badge colours on Badges", async ({
  page,
}, info) => {
  test.skip(info.project.name !== "desktop", "sets the window's size itself");
  await page.setViewportSize({ width: 1024, height: 768 });
  await openMap(page);
  await expect(pill(page).getByTestId("pill-step")).toHaveCount(6);
  await expect(pill(page)).toContainText(
    "Eleven cities are drawn larger than life",
  );
  await openMap(page, "?layer=badges");
  await expect(pill(page).getByTestId("pill-step")).toHaveCount(
    data.badges.badges.length + data.badges.fallbacks.length,
  );
});

test("ruling 3: a zoom button changes s by 1.5 about the middle of the map area", async ({
  page,
}, info) => {
  test.skip(info.project.name !== "desktop", "sets the window's size itself");
  await page.setViewportSize({ width: 1024, height: 768 });
  await openMap(page, "?v=16.00,76.21,20.00");
  const { mid } = await area(page, BANDS.compact);
  const hex = await hexUnder(page, mid.x, mid.y);
  await zoomIn(page).click();
  await settle(page);
  expect((await viewText(page))[0]).toBe("30.00");
  expect(await hexUnder(page, mid.x, mid.y)).toBe(hex);
  await page.getByRole("button", { name: "Zoom out", exact: true }).click();
  await settle(page);
  expect((await viewText(page))[0]).toBe("20.00");
});

test("ruling 2: the card closes when the window becomes the desktop layout, and stays closed on the way back", async ({
  page,
}, info) => {
  test.skip(info.project.name !== "desktop", "sets the window's size itself");
  await page.setViewportSize({ width: 1024, height: 768 });
  await openMap(page);
  await pillStrip(page).click();
  await expect(legend(page)).toBeVisible();
  await page.setViewportSize({ width: 1280, height: 768 });
  await expect(legend(page)).toBeVisible();
  await page.setViewportSize({ width: 1024, height: 768 });
  await expect(legend(page)).toBeHidden();
  await expect(pillStrip(page)).toHaveAttribute("aria-expanded", "false");
});

test("ruling 5: the canvas is an image with a text name", async ({ page }) => {
  await openMap(page);
  await expect(
    page.getByRole("img", {
      name: "Map of Australia in hexes. Use search or the table of all regions to read it without the map.",
    }),
  ).toHaveCount(1);
});

test("ruling 2: on a phone the chips scroll sideways under a finger, and the gaps are the map's", async ({
  page,
}, info) => {
  test.skip(!isPhone(info), "touch only");
  await openMap(page);
  const row = chips(page);
  const box = (await row.boundingBox())!;
  const y = box.y + 15;
  expect(await row.evaluate((el) => el.scrollLeft)).toBe(0);
  await new Pointer(page, true).drag(
    { x: box.x + box.width - 40, y },
    { x: box.x + 60, y },
  );
  await expect
    .poll(() => row.evaluate((el) => el.scrollLeft))
    .toBeGreaterThan(0);
  // While the row scrolls its whole box is the row's (4.2g, ruling 3); just below it is the map.
  const under = await page.evaluate(
    ([x, y]) => !!document.elementFromPoint(x, y)?.closest("[data-testid=map]"),
    [box.x + 2, box.y + box.height + 2],
  );
  expect(under).toBe(true);
});
