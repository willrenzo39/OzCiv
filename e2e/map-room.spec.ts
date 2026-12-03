// Session 5.1f's acceptance rows 1 to 10, on the built site: the map makes room for the panel
// (PHASES §7). A row that sets the window's size runs on the desktop project; row 7 is a touch row
// on the phone project (shared ruling 13). Positions are compared in map units within 0.02 and on
// the page within 1 px; two clicks that are not a double click are more than 300 ms apart.
import { expect, test, type Page } from "@playwright/test";
import { hexCentre } from "../src/lib/hex";
import { mapToScreen, screenToMap } from "../src/lib/view";
import {
  bandsOf,
  data,
  hexOnPage,
  hexUnder,
  mapRoot,
  mapState,
  openMap,
  Pointer,
  viewport,
  viewText,
} from "./map-helpers";

type Point = { x: number; y: number };

const panel = (page: Page) => page.getByTestId("panel");
const closeButton = (page: Page) =>
  page.getByRole("button", { name: "Close panel", exact: true });

const V = "?v=16.00,76.21,30.00";

const desktopOnly = (name: string) =>
  test.skip(name !== "desktop", "sets the window's size itself");

/** The middle of the map area, in page pixels, from the map element's box and `data-bands`. */
async function areaMiddle(page: Page): Promise<Point> {
  const vp = await viewport(page);
  return {
    x: vp.x + (vp.width - vp.bands.right) / 2,
    y: vp.y + vp.bands.top + (vp.height - vp.bands.top - vp.bands.bottom) / 2,
  };
}

/** The map point at the middle of the map area (5.1f, ruling 6). */
async function areaMiddlePoint(page: Page): Promise<Point> {
  const vp = await viewport(page);
  const st = await mapState(page);
  const mid = await areaMiddle(page);
  return screenToMap(st, vp, mid.x - vp.x, mid.y - vp.y);
}

/** The map point under a page point. */
async function mapPointAt(page: Page, p: Point): Promise<Point> {
  const vp = await viewport(page);
  const st = await mapState(page);
  return screenToMap(st, vp, p.x - vp.x, p.y - vp.y);
}

function expectNear(a: Point, b: Point, within: number, what: string) {
  expect(Math.abs(a.x - b.x), `${what}: x ${a.x} against ${b.x}`).toBeLessThan(
    within,
  );
  expect(Math.abs(a.y - b.y), `${what}: y ${a.y} against ${b.y}`).toBeLessThan(
    within,
  );
}

/** Whether a page point lands on the map itself, not on a control laid over it. */
async function onMap(page: Page, p: Point): Promise<boolean> {
  return page.evaluate(
    ([x, y]) => {
      const el = document.elementFromPoint(x, y);
      return (
        el instanceof HTMLCanvasElement && !!el.closest('[data-testid="map"]')
      );
    },
    [p.x, p.y],
  );
}

/**
 * Land hexes whose centres lie in a page-pixel box and on the map itself, nearest `aim` first. Each
 * is checked to be the hex the map finds under its centre.
 */
async function landIn(
  page: Page,
  within: { x0: number; x1: number; y0: number; y1: number },
  aim: Point,
  not: number[] = [],
): Promise<{ id: number; p: Point; region: number }[]> {
  const vp = await viewport(page);
  const st = await mapState(page);
  const out: { id: number; p: Point; region: number; d: number }[] = [];
  for (let id = 0; id < data.hexes.count; id++) {
    const region = data.hexes.region[id];
    if (region < 0 || not.includes(region)) continue;
    const c = hexCentre(data.hexes.q[id], data.hexes.r[id]);
    const s = mapToScreen(st, vp, c.x, c.y);
    const p = { x: vp.x + s.x, y: vp.y + s.y };
    if (
      p.x < within.x0 ||
      p.x > within.x1 ||
      p.y < within.y0 ||
      p.y > within.y1
    )
      continue;
    out.push({ id, p, region, d: Math.hypot(p.x - aim.x, p.y - aim.y) });
  }
  out.sort((a, b) => a.d - b.d);
  const checked: { id: number; p: Point; region: number }[] = [];
  for (const c of out.slice(0, 40))
    if (
      (await hexUnder(page, c.p.x, c.p.y)) === c.id &&
      (await onMap(page, c.p))
    )
      checked.push(c);
  return checked;
}

/** The nearest checked land hex to `aim`, anywhere in the map area. */
async function landNear(page: Page, aim: Point, not: number[] = []) {
  const vp = await viewport(page);
  const [hit] = await landIn(
    page,
    {
      x0: vp.x + 20,
      x1: vp.x + vp.width - vp.bands.right - 20,
      y0: vp.y + vp.bands.top + 20,
      y1: vp.y + vp.height - vp.bands.bottom - 20,
    },
    aim,
    not,
  );
  expect(hit, `a land hex near ${aim.x}, ${aim.y}`).toBeTruthy();
  return hit;
}

/** A page point on open sea in the map area, on the map itself. */
async function seaPoint(page: Page): Promise<Point> {
  const vp = await viewport(page);
  const right = vp.x + vp.width - vp.bands.right;
  for (let y = vp.y + 40; y < vp.y + vp.height - 40; y += 12)
    for (let x = vp.x + 40; x < right - 40; x += 12) {
      const id = await hexUnder(page, x, y);
      if (
        (id < 0 || data.hexes.region[id] < 0) &&
        (await onMap(page, { x, y }))
      )
        return { x, y };
    }
  throw new Error("no open sea in the map area");
}

/** Waits until the view has not changed for 300 ms (past any slide, pan and settle). */
async function still(page: Page) {
  let last = (await viewText(page)).join();
  for (let i = 0; i < 20; i++) {
    await page.waitForTimeout(300);
    const now = (await viewText(page)).join();
    if (now === last) return;
    last = now;
  }
  throw new Error("the map did not come to rest");
}

/** Waits for two animation frames, so what the last event did is on the root. */
async function frames(page: Page) {
  await page.evaluate(
    () =>
      new Promise<void>((r) =>
        requestAnimationFrame(() => requestAnimationFrame(() => r())),
      ),
  );
}

const SIZES: { width: number; height: number; half: number }[] = [
  { width: 1440, height: 900, half: 202 },
  { width: 1024, height: 768, half: 202 },
  { width: 888, height: 378, half: 172 },
];

/** Row 1's click: a land tile in the left half of the map area, a third of the way across. */
async function clickLeftTile(page: Page) {
  const vp = await viewport(page);
  const mid = await areaMiddle(page);
  const tile = await landNear(page, { x: vp.x + vp.width * 0.33, y: mid.y });
  expect(tile.p.x - vp.x).toBeLessThan(vp.width / 2);
  await page.mouse.click(tile.p.x, tile.p.y);
  await expect(panel(page)).toBeVisible();
  return tile;
}

test.describe("5.1f, the map makes room for the panel", () => {
  test("acceptance row 1: the slide", async ({ page }, info) => {
    desktopOnly(info.project.name);
    for (const size of SIZES) {
      await page.setViewportSize({ width: size.width, height: size.height });
      await openMap(page, V);
      await still(page);
      const s0 = (await viewText(page))[0];
      const mid0 = await areaMiddlePoint(page);
      const tile = await clickLeftTile(page);
      await still(page);
      expect((await bandsOf(page)).right, `${size.width}`).toBe(size.half * 2);
      expect((await viewText(page))[0], `${size.width}: s`).toBe(s0);
      expectNear(
        await areaMiddlePoint(page),
        mid0,
        0.02,
        `${size.width}: the middle of the map area`,
      );
      const centre = await hexOnPage(page, tile.id);
      expectNear(
        centre,
        { x: tile.p.x - size.half, y: tile.p.y },
        1,
        `${size.width}: the tile's centre`,
      );
    }
  });

  test("acceptance row 2: it slides back", async ({ page }, info) => {
    desktopOnly(info.project.name);
    await page.setViewportSize({ width: 1440, height: 900 });
    const ways: [string, (page: Page) => Promise<void>][] = [
      ["Esc", (page) => page.keyboard.press("Escape")],
      ["the Close button", (page) => closeButton(page).click()],
      [
        "a click on open sea",
        async (page) => {
          const sea = await seaPoint(page);
          await page.mouse.click(sea.x, sea.y);
        },
      ],
    ];
    for (const [name, close] of ways) {
      await openMap(page, V);
      await still(page);
      const before = await viewText(page);
      await clickLeftTile(page);
      await still(page);
      expect(await viewText(page), `${name}: slid`).not.toEqual(before);
      await page.waitForTimeout(350); // not a double click
      await close(page);
      await expect(panel(page)).toBeHidden();
      await still(page);
      expect(await viewText(page), name).toEqual(before);
    }
  });

  test("acceptance row 3: another tile", async ({ page }, info) => {
    desktopOnly(info.project.name);
    await page.setViewportSize({ width: 1440, height: 900 });
    await openMap(page, V);
    const first = await clickLeftTile(page);
    await still(page);
    const mid = await areaMiddle(page);
    const other = await landNear(page, { x: mid.x + 60, y: mid.y - 40 }, [
      first.region,
    ]);
    const before = await viewText(page);
    await page.waitForTimeout(350); // not a double click
    await page.mouse.click(other.p.x, other.p.y);
    await expect(panel(page)).toHaveAttribute(
      "data-region",
      data.regions.regions[other.region].code,
    );
    await still(page);
    expect(await viewText(page)).toEqual(before);
  });

  test("acceptance row 4: one move with ruling 4", async ({ page }, info) => {
    desktopOnly(info.project.name);
    await page.setViewportSize({ width: 1440, height: 900 });
    await openMap(page, V);
    await still(page);
    const vp = await viewport(page);
    const s0 = (await viewText(page))[0];
    const [tile] = await landIn(
      page,
      {
        x0: vp.x + vp.width - 150,
        x1: vp.x + vp.width - 20,
        y0: vp.y + 100,
        y1: vp.y + vp.height - 100,
      },
      { x: vp.x + vp.width - 75, y: vp.y + vp.height / 2 },
    );
    expect(tile, "a land hex in the rightmost 150 px").toBeTruthy();
    // Record every view the map passes through: one move goes one way and never turns back.
    await mapRoot(page).evaluate((el) => {
      const seen: string[] = [];
      (window as unknown as { __seen?: string[] }).__seen = seen;
      new MutationObserver(() =>
        seen.push(
          `${(el as HTMLElement).dataset.cx},${(el as HTMLElement).dataset.cy}`,
        ),
      ).observe(el, {
        attributes: true,
        attributeFilter: ["data-cx", "data-cy"],
      });
    });
    await page.mouse.click(tile.p.x, tile.p.y);
    await expect(panel(page)).toBeVisible();
    await still(page);
    const centre = await hexOnPage(page, tile.id);
    expectNear(centre, await areaMiddle(page), 1, "the tile at the middle");
    expect((await viewText(page))[0]).toBe(s0);
    const seen = await page.evaluate(
      () => (window as unknown as { __seen: string[] }).__seen,
    );
    const xs = seen.map((t) => Number(t.split(",")[0]));
    for (let i = 1; i < xs.length; i++)
      expect(
        Math.sign(xs[i] - xs[i - 1]) * Math.sign(xs[xs.length - 1] - xs[0]),
        `cx went ${xs.join(" ")}`,
      ).toBeGreaterThanOrEqual(0);
  });

  test("acceptance row 5: a double click", async ({ page }, info) => {
    desktopOnly(info.project.name);
    await page.setViewportSize({ width: 1440, height: 900 });
    for (const gap of [0, 150]) {
      await openMap(page, V);
      await still(page);
      const vp = await viewport(page);
      const s0 = (await mapState(page)).s;
      const tile = await landNear(page, {
        x: vp.x + vp.width * 0.4,
        y: vp.y + vp.height * 0.4,
      });
      await page.mouse.click(tile.p.x, tile.p.y);
      if (gap) await page.waitForTimeout(gap);
      await page.mouse.click(tile.p.x, tile.p.y);
      await still(page);
      expect((await viewText(page))[0], `gap ${gap}: s`).toBe(
        (s0 * 1.5).toFixed(2),
      );
      expect(
        await hexUnder(page, tile.p.x, tile.p.y),
        `gap ${gap}: the hex under the pointer`,
      ).toBe(tile.id);
    }
  });

  test("acceptance row 6: the visitor takes the map", async ({
    page,
  }, info) => {
    desktopOnly(info.project.name);
    await page.setViewportSize({ width: 1440, height: 900 });
    await openMap(page, V);
    await still(page);
    const vp = await viewport(page);
    const mid = await areaMiddle(page);
    const tile = await landNear(page, { x: vp.x + vp.width * 0.33, y: mid.y });
    await page.mouse.click(tile.p.x, tile.p.y);
    await page.waitForTimeout(60);
    await page.mouse.wheel(0, -100);
    await frames(page);
    const under = await mapPointAt(page, tile.p);
    await page.waitForTimeout(800);
    expectNear(
      await mapPointAt(page, tile.p),
      under,
      0.02,
      "under the pointer",
    );
    await expect(panel(page)).toBeVisible();
  });

  test("acceptance row 7: the sheet is as it was", async ({ page }, info) => {
    test.skip(info.project.name !== "phone", "a touch row");
    await openMap(page, V);
    await still(page);
    const vp = await viewport(page);
    // The map area the half sheet will leave: the bands with a half sheet (shared ruling 3).
    const bottom = Math.round(0.52 * vp.height) + 52;
    const aim = {
      x: vp.x + vp.width / 2,
      y: vp.y + vp.bands.top + (vp.height - vp.bands.top - bottom) / 2,
    };
    const tile = await landNear(page, aim);
    const before = await viewText(page);
    await new Pointer(page, true).click(tile.p.x, tile.p.y);
    await expect(panel(page)).toHaveAttribute("data-sheet", "half");
    await page.waitForTimeout(240 + 120 + 200);
    await still(page);
    const after = await viewText(page);
    expect([after[1], after[2]]).toEqual([before[1], before[2]]);
  });

  test("acceptance row 8: turning, zoomed out", async ({ page }, info) => {
    desktopOnly(info.project.name);
    const upright = { width: 440, height: 763 };
    const sideways = { width: 888, height: 378 };
    const noV = async (what: string) => {
      await still(page);
      expect(new URL(page.url()).searchParams.get("v"), what).toBeNull();
    };
    await page.setViewportSize(upright);
    await openMap(page, "");
    await noV("/ upright");
    await page.setViewportSize(sideways);
    await noV("/ sideways");
    await page.setViewportSize(upright);
    await noV("/ upright again");

    await openMap(page, "?r=11703");
    await expect(panel(page)).toHaveAttribute("data-sheet", "half");
    await noV("r upright");
    await page.setViewportSize(sideways);
    await expect(panel(page)).toHaveAttribute("data-sheet", "");
    expect((await bandsOf(page)).right).toBe(344);
    await noV("r sideways");
    await page.setViewportSize(upright);
    await expect(panel(page)).toHaveAttribute("data-sheet", "half");
    await noV("r upright again");

    await openMap(page, "");
    await still(page);
    const vp = await viewport(page);
    const tile = await landNear(page, {
      x: vp.x + vp.width / 2,
      y: vp.y + vp.bands.top + 120,
    });
    await page.mouse.click(tile.p.x, tile.p.y);
    await expect(panel(page)).toBeVisible();
    await still(page);
    let s = (await viewText(page))[0];
    for (let i = 0; i < 20; i++) {
      await page.keyboard.press("-");
      await still(page);
      const now = (await viewText(page))[0];
      if (now === s) break;
      s = now;
    }
    await page.setViewportSize(sideways);
    await still(page);
    const turned = (await viewText(page))[0];
    await page.keyboard.press("-");
    await still(page);
    expect((await viewText(page))[0]).toBe(turned);
  });

  test("acceptance row 9: turning, anywhere else", async ({ page }, info) => {
    desktopOnly(info.project.name);
    const upright = { width: 440, height: 763 };
    const sideways = { width: 888, height: 378 };
    await page.setViewportSize(upright);
    await openMap(page, V);
    await still(page);
    const vp = await viewport(page);
    const bottom = Math.round(0.52 * vp.height) + 52;
    const tile = await landNear(page, {
      x: vp.x + vp.width / 2,
      y: vp.y + vp.bands.top + (vp.height - vp.bands.top - bottom) / 2,
    });
    await page.mouse.click(tile.p.x, tile.p.y);
    await expect(panel(page)).toHaveAttribute("data-sheet", "half");
    await page.waitForTimeout(400);
    await still(page);
    const m = await areaMiddlePoint(page);
    const s = (await viewText(page))[0];
    await page.setViewportSize(sideways);
    await expect(panel(page)).toHaveAttribute("data-sheet", "");
    await still(page);
    expectNear(await areaMiddlePoint(page), m, 0.02, "sideways");
    expect((await viewText(page))[0], "sideways: s").toBe(s);
    await page.setViewportSize(upright);
    await expect(panel(page)).toHaveAttribute("data-sheet", "half");
    await page.waitForTimeout(400);
    await still(page);
    expectNear(await areaMiddlePoint(page), m, 0.02, "upright again");
    expect((await viewText(page))[0], "upright again: s").toBe(s);

    await page.setViewportSize({ width: 1440, height: 900 });
    await openMap(page, V);
    await still(page);
    const mid = await areaMiddle(page);
    const wide = await landNear(page, mid);
    await page.mouse.click(wide.p.x, wide.p.y);
    await expect(panel(page)).toBeVisible();
    await still(page);
    const m2 = await areaMiddlePoint(page);
    const s2 = (await viewText(page))[0];
    await page.setViewportSize({ width: 1100, height: 900 });
    await still(page);
    expect((await bandsOf(page)).right).toBe(404);
    expectNear(await areaMiddlePoint(page), m2, 0.02, "1,100 × 900");
    expect((await viewText(page))[0], "1,100 × 900: s").toBe(s2);
  });

  test("acceptance row 10: reduced motion", async ({ page }, info) => {
    desktopOnly(info.project.name);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize({ width: 1440, height: 900 });
    await openMap(page, V);
    await still(page);
    const cx0 = (await viewText(page))[1];
    await clickLeftTile(page);
    await page.waitForTimeout(50);
    const cx50 = (await viewText(page))[1];
    await still(page);
    const cx = (await viewText(page))[1];
    expect(cx50).toBe(cx);
    expect(cx, "the map slid").not.toBe(cx0);
  });

  test("review: a resize during a search result's fly lets it finish", async ({
    page,
  }, info) => {
    desktopOnly(info.project.name);
    await page.setViewportSize({ width: 1440, height: 900 });
    await openMap(page, "");
    await still(page);
    const field = page.getByRole("combobox", {
      name: "Search regions and places",
    });
    await field.fill("sydney inner");
    await field.press("Enter");
    await page.waitForTimeout(200); // the fly takes 600 ms
    await page.setViewportSize({ width: 1430, height: 900 });
    await still(page);
    // The fly ends at the region view's s (62 here), not part-way.
    expect((await viewText(page))[0]).toBe("62.00");
  });

  test("review: Esc with the mouse held on the map still slides back", async ({
    page,
  }, info) => {
    desktopOnly(info.project.name);
    await page.setViewportSize({ width: 1440, height: 900 });
    await openMap(page, V);
    await still(page);
    const before = await viewText(page);
    await clickLeftTile(page);
    await still(page);
    await page.waitForTimeout(350); // not a double click
    const sea = await seaPoint(page);
    await page.mouse.move(sea.x, sea.y);
    await page.mouse.down();
    await page.keyboard.press("Escape");
    await expect(panel(page)).toBeHidden();
    await page.mouse.up();
    await still(page);
    expect(await viewText(page)).toEqual(before);
  });
});
