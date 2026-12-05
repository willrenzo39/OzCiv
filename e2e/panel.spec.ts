// Session 5.1b's acceptance rows 1 to 14, on the built site: the panel in the desktop and compact
// layouts (PHASES §7). Every row runs on the desktop project with the window at 1,440 × 900 unless
// it says otherwise. Row 13 (under 900 px nothing changes) is replaced by 5.1c's rows, in
// e2e/sheet.spec.ts (5.1c, ruling 9).
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, test, type Page } from "@playwright/test";
import { hexCentre } from "../src/lib/hex";
import { hexAtPoint } from "../src/lib/topology";
import { CELL_BOX, mapToScreen, screenToMap } from "../src/lib/view";
import {
  data,
  expectColour,
  hexOnPage,
  hexUnder,
  mapState,
  openMap,
  pixelAt,
  Pointer,
  settle,
  topo,
  viewport,
  viewText,
} from "./map-helpers";
import { readPng } from "./png";

type Point = { x: number; y: number };
type Box = { x: number; y: number; width: number; height: number };

const panel = (page: Page) => page.getByTestId("panel");
const panelBody = (page: Page) => page.getByTestId("panel-body");
const row = (page: Page, id: string) =>
  panel(page).locator(`[data-metric="${id}"]`);
// 5.2a: an open note now holds a button too ("Open in Data & Sources"); the row's own is the first.
const rowButton = (page: Page, id: string) =>
  row(page, id).getByRole("button").first();
// Inside the strip: the badge is a button too, and "Science Campus" begins with a yield's name.
const yieldButton = (page: Page, name: string) =>
  panel(page)
    .locator(".sheet-yields")
    .getByRole("button", { name: new RegExp(`^${name}\\b`) });
const closeButton = (page: Page) =>
  page.getByRole("button", { name: "Close panel", exact: true });

const desktopOnly = (name: string) =>
  test.skip(name !== "desktop", "sets the window's size itself");

async function at1440(page: Page) {
  await page.setViewportSize({ width: 1440, height: 900 });
}

/** The middle of the map area, in page pixels, from the map element's box and `data-bands`. */
async function areaMiddle(page: Page): Promise<Point> {
  const vp = await viewport(page);
  return {
    x: vp.x + (vp.width - vp.bands.right) / 2,
    y: vp.y + vp.bands.top + (vp.height - vp.bands.top - vp.bands.bottom) / 2,
  };
}

/** The map point at the middle of the map area. */
async function areaMiddlePoint(page: Page): Promise<Point> {
  const vp = await viewport(page);
  const st = await mapState(page);
  const mid = await areaMiddle(page);
  return screenToMap(st, vp, mid.x - vp.x, mid.y - vp.y);
}

/**
 * Land hexes whose centres lie in a page-pixel box, nearest `aim` first, from the map's attributes
 * read once. Each is checked to be the hex the map finds under its centre.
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
    if ((await hexUnder(page, c.p.x, c.p.y)) === c.id) checked.push(c);
  return checked;
}

/**
 * A page point over sea in the map area. The view is read once and the points are tried with the
 * pure functions: asking the page for each of hundreds of points ran past the test's 30 s on a busy
 * PC (6.1b, ruling 1).
 */
async function seaInArea(page: Page): Promise<Point> {
  const vp = await viewport(page);
  const st = await mapState(page);
  const right = vp.x + vp.width - vp.bands.right;
  for (let fy = 0.15; fy < 0.9; fy += 0.05)
    for (let x = vp.x + 30; x < right - 30; x += 30) {
      const y = vp.y + vp.height * fy;
      const m = screenToMap(st, vp, x - vp.x, y - vp.y);
      const id = hexAtPoint(topo, m.x, m.y);
      if (id < 0 || data.hexes.region[id] < 0) return { x, y };
    }
  throw new Error("no sea in the map area");
}

function meets(a: Box, b: Box): boolean {
  return (
    a.x < b.x + b.width &&
    b.x < a.x + a.width &&
    a.y < b.y + b.height &&
    b.y < a.y + a.height
  );
}

function inside(a: Box, b: Box): boolean {
  return (
    a.x >= b.x &&
    a.y >= b.y &&
    a.x + a.width <= b.x + b.width &&
    a.y + a.height <= b.y + b.height
  );
}

const index11703 = data.regions.regions.findIndex((r) => r.code === "11703");

test.describe("desktop and compact", () => {
  test.beforeEach(async ({ page }, info) => {
    desktopOnly(info.project.name);
    await at1440(page);
  });

  test("acceptance row 1: a click opens the panel on that region", async ({
    page,
  }) => {
    await openMap(page, "?v=63.00,136.83,30.00");
    await expect(panel(page)).toBeHidden();
    const sydney = await hexOnPage(page, 11169);
    await page.mouse.click(sydney.x, sydney.y);
    const p = panel(page);
    await expect(p).toBeVisible();
    await expect(p).toHaveAttribute("data-region", "11703");
    await expect(
      p.getByRole("heading", { level: 2, name: "Sydney Inner City" }),
    ).toBeVisible();
    await expect(p).toContainText("New South Wales · Greater Sydney");
    await expect(p).toContainText("Sydney · Haymarket · Glebe");
    await expect(p).toContainText("Finance District");
    await expect(p).toContainText(
      "Finance is 21% of the jobs here: 5.8 times the national share.",
    );

    // A hex of another region, inside the map area: the panel changes, all of it.
    await settle(page);
    const vp = await viewport(page);
    const right = vp.x + vp.width - vp.bands.right;
    const [other] = await landIn(
      page,
      {
        x0: vp.x + 40,
        x1: right - 80,
        y0: vp.y + 60,
        y1: vp.y + vp.height - 60,
      },
      { x: sydney.x - 90, y: sydney.y },
      [index11703],
    );
    const region = data.regions.regions[other.region];
    await page.waitForTimeout(350); // not a double click
    await page.mouse.click(other.p.x, other.p.y);
    await expect(p).toHaveAttribute("data-region", region.code);
    await expect(
      p.getByRole("heading", { level: 2, name: region.name, exact: true }),
    ).toBeVisible();
    await expect(p).not.toContainText("Sydney Inner City");
    await expect(p).not.toContainText("Finance District");
  });

  test("acceptance row 2: it closes three ways", async ({ page }) => {
    const map = await openMap(page, "?r=11703");
    await expect(panel(page)).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(panel(page)).toBeHidden();
    await expect(map).toHaveAttribute("data-selected", "");

    await openMap(page, "?r=11703");
    await expect(panel(page)).toBeVisible();
    const sea = await seaInArea(page);
    await page.mouse.click(sea.x, sea.y);
    await expect(panel(page)).toBeHidden();
    await expect(map).toHaveAttribute("data-selected", "");

    await openMap(page, "?r=11703");
    const close = closeButton(page);
    await expect(close).toBeVisible();
    const box = (await close.boundingBox())!;
    expect([box.width, box.height].map((n) => n.toFixed(2))).toEqual([
      "36.00",
      "36.00",
    ]);
    expect(inside(box, (await panel(page).boundingBox())!)).toBe(true);
    await close.click();
    await expect(panel(page)).toBeHidden();
    await expect(map).toHaveAttribute("data-selected", "");
    await expect(map).toBeFocused();

    // Ruling 1: after Esc with the focus inside the panel, the focus is on the map element too.
    await openMap(page, "?r=11703");
    await rowButton(page, "population").focus();
    await page.keyboard.press("Escape");
    await expect(panel(page)).toBeHidden();
    await expect(map).toBeFocused();

    // Ruling 3 as amended: the head does not scroll. At 1,024 × 768 with the body scrolled to its
    // foot, the Close button's box is where it was, and it still closes the panel.
    await page.setViewportSize({ width: 1024, height: 768 });
    await openMap(page, "?r=11703");
    await page.waitForTimeout(500); // past `rise`
    const before = (await closeButton(page).boundingBox())!;
    const body = panelBody(page);
    await body.evaluate((el) => {
      el.scrollTop = el.scrollHeight;
    });
    await expect
      .poll(() =>
        body.evaluate(
          (el) => el.scrollTop + el.clientHeight >= el.scrollHeight - 1,
        ),
      )
      .toBe(true);
    expect(await body.evaluate((el) => el.scrollTop)).toBeGreaterThan(0);
    const after = (await closeButton(page).boundingBox())!;
    expect(after).toEqual(before);
    await closeButton(page).click();
    await expect(panel(page)).toBeHidden();
    await expect(map).toHaveAttribute("data-selected", "");
  });

  test("acceptance row 2: the map's focus ring is painted", async ({
    page,
  }) => {
    const map = await openMap(page, "?v=4.00,106.09,14.00&names=0");
    // Ruling 7: with the map focused by Tab, a pixel 1 px inside its top left corner is `accent`.
    for (let i = 0; i < 12; i++) {
      if (await map.evaluate((el) => el === document.activeElement)) break;
      await page.keyboard.press("Tab");
    }
    await expect(map).toBeFocused();
    const box = (await map.boundingBox())!;
    expectColour(await pixelAt(page, box.x + 1, box.y + 1), [226, 171, 69]);

    // Not after a mouse click on the map.
    await openMap(page, "?v=4.00,106.09,14.00&names=0");
    const sea = await seaInArea(page);
    await page.mouse.click(sea.x, sea.y);
    await expect(map).toBeFocused();
    const px = await pixelAt(page, box.x + 1, box.y + 1);
    const distance = Math.hypot(px[0] - 226, px[1] - 171, px[2] - 69);
    expect(distance, `rgb(${px.slice(0, 3).join(", ")})`).toBeGreaterThan(30);
  });

  test("ruling 1: a double click whose second click lands on the panel it opened is one click", async ({
    page,
  }) => {
    await openMap(page, "?v=16.00,76.21,30.00");
    const vp = await viewport(page);
    const panelLeft = vp.x + vp.width - 404;
    const [under] = await landIn(
      page,
      {
        x0: panelLeft + 60,
        x1: vp.x + vp.width - 60,
        y0: vp.y + 300,
        y1: vp.y + vp.height - 100,
      },
      { x: panelLeft + 200, y: vp.y + vp.height / 2 + 100 },
    );
    const [s0] = await viewText(page);
    await page.mouse.dblclick(under.p.x, under.p.y);
    await expect(panel(page)).toBeVisible();
    await page.waitForTimeout(600);
    expect((await viewText(page))[0]).toBe(s0);
    await expect(panel(page)).toHaveAttribute(
      "data-region",
      data.regions.regions[under.region].code,
    );
    // Whatever the second click met inside the panel did nothing: no note or yield opened.
    await expect(panel(page).locator('[aria-expanded="true"]')).toHaveCount(0);
  });

  test("acceptance row 3: the bands", async ({ page }) => {
    const map = await openMap(page, "?r=11703");
    await expect(map).toHaveAttribute("data-bands", "0,404,0");
    await page.keyboard.press("Escape");
    await expect(map).toHaveAttribute("data-bands", "0,0,0");

    await page.setViewportSize({ width: 1024, height: 768 });
    await openMap(page, "?r=11703");
    await expect(map).toHaveAttribute("data-bands", "48,404,52");
    await page.keyboard.press("Escape");
    await expect(map).toHaveAttribute("data-bands", "48,0,52");

    // The zoom-in button and the + key zoom about the middle of the map area.
    await at1440(page);
    const start = "?r=11703&v=63.00,136.83,30.00";
    await openMap(page, start);
    const before = await areaMiddlePoint(page);
    await page.getByRole("button", { name: "Zoom in", exact: true }).click();
    await settle(page);
    const [s] = await viewText(page);
    expect(s).toBe("45.00");
    const after = await areaMiddlePoint(page);
    expect(Math.abs(after.x - before.x)).toBeLessThan(0.02);
    expect(Math.abs(after.y - before.y)).toBeLessThan(0.02);
    const byButton = await viewText(page);

    await openMap(page, start);
    await page.keyboard.press("+");
    await settle(page);
    expect(await viewText(page)).toEqual(byButton);

    // The limit follows the map area: a long drag to the left stops with the map area's middle
    // on the box's east edge, and the map element's middle east of it.
    await openMap(page, "?r=11703");
    const mid = await areaMiddle(page);
    for (let i = 0; i < 12; i++)
      await new Pointer(page, false).drag(
        { x: mid.x + 150, y: mid.y },
        { x: mid.x - 150, y: mid.y },
        5,
      );
    await settle(page);
    const edge = await areaMiddlePoint(page);
    expect(edge.x).toBeLessThanOrEqual(CELL_BOX.maxX + 0.01);
    expect(edge.x).toBeGreaterThan(CELL_BOX.maxX - 0.02);
    expect((await mapState(page)).cx).toBeGreaterThan(CELL_BOX.maxX);
  });

  test("acceptance row 4: the tile stays in view", async ({ page }) => {
    await openMap(page, "?v=16.00,76.21,30.00");
    const vp = await viewport(page);
    const s0 = (await viewText(page))[0];
    const panelLeft = vp.x + vp.width - 404;
    const [under] = await landIn(
      page,
      {
        x0: panelLeft + 31,
        x1: vp.x + vp.width - 40,
        y0: vp.y + 100,
        y1: vp.y + vp.height - 100,
      },
      { x: panelLeft + 150, y: vp.y + vp.height / 2 },
    );
    expect(under, "a land hex under where the panel will be").toBeTruthy();
    await page.mouse.click(under.p.x, under.p.y);
    await expect(panel(page)).toBeVisible();
    await page.waitForTimeout(600); // the slide (240 ms) and the settle
    // 5.1f, ruling 11: the slide (202 px left) brings this tile into view without centring it.
    const centre = await hexOnPage(page, under.id);
    const mid = await areaMiddle(page);
    expect(Math.abs(centre.x - (under.p.x - 202))).toBeLessThanOrEqual(1);
    expect(Math.abs(centre.y - under.p.y)).toBeLessThanOrEqual(1);
    expect(centre.x).toBeLessThan(panelLeft);
    expect((await viewText(page))[0]).toBe(s0);

    // A click well inside the map area moves nothing.
    const [inArea] = await landIn(
      page,
      { x0: mid.x - 200, x1: mid.x + 200, y0: mid.y - 200, y1: mid.y + 200 },
      { x: mid.x - 100, y: mid.y + 60 },
      [under.region],
    );
    const [, cx, cy] = await viewText(page);
    await page.mouse.click(inArea.p.x, inArea.p.y);
    await expect(panel(page)).toHaveAttribute(
      "data-region",
      data.regions.regions[inArea.region].code,
    );
    await page.waitForTimeout(600);
    const [, cx2, cy2] = await viewText(page);
    expect([cx2, cy2]).toEqual([cx, cy]);
  });

  test("acceptance row 5: a cold open", async ({ page }) => {
    await openMap(page, "?r=11703");
    await expect(panel(page)).toBeVisible();
    expect(await viewText(page)).toEqual(["62.00", "66.26", "136.83"]);

    await page.setViewportSize({ width: 1024, height: 768 });
    await openMap(page, "?r=11703");
    await expect(panel(page)).toBeVisible();
    expect(await viewText(page)).toEqual(["62.00", "66.26", "136.86"]);
  });

  test("acceptance row 6: the figures on the page", async ({ page }) => {
    await openMap(page, "?r=11703");
    const income = row(page, "median_household_income_weekly");
    await expect(income).toContainText("$2,222");
    await expect(income).toContainText("higher than 85% of 340 regions");
    await expect(income).toContainText("national median $1,682");
    const track = (await income.getByTestId("track").boundingBox())!;
    const fill = (await income.getByTestId("track-fill").boundingBox())!;
    expect(Math.abs(fill.width - 0.8471 * track.width)).toBeLessThanOrEqual(1);

    await expect(row(page, "local_jobs")).toContainText(
      "the highest of 340 regions",
    );
    const mines = row(page, "mines");
    await expect(mines).toContainText("equal lowest with 274 other regions");
    const mFill = (await mines.getByTestId("track-fill").boundingBox())!;
    const tick = (await mines.getByTestId("track-tick").boundingBox())!;
    expect(
      Math.abs(mFill.x + mFill.width - (tick.x + tick.width / 2)),
    ).toBeLessThanOrEqual(1);

    await expect(row(page, "indigenous_share")).toBeVisible();
    await expect(
      row(page, "indigenous_share").getByTestId("track"),
    ).toHaveCount(0);
  });

  test("acceptance row 7: a source note", async ({ page }) => {
    await openMap(page, "?r=11703");
    const income = row(page, "median_household_income_weekly");
    const button = rowButton(page, "median_household_income_weekly");
    await expect(button).toHaveAttribute("aria-expanded", "false");
    const lines = [
      "Australian Bureau of Statistics: Census of Population and Housing 2021, General Community Profile. Terms: CC BY 4.0.",
      "Table or measure: G02.",
      "Counted where people live.",
    ];
    for (const line of lines) await expect(income).not.toContainText(line);
    await button.click();
    await expect(button).toHaveAttribute("aria-expanded", "true");
    for (const line of lines)
      await expect(income.getByText(line, { exact: true })).toBeVisible();
    await button.click();
    await expect(button).toHaveAttribute("aria-expanded", "false");
    for (const line of lines) await expect(income).not.toContainText(line);

    const gold = yieldButton(page, "Gold");
    const food = yieldButton(page, "Food");
    const note = panel(page).getByTestId("yield-note");
    await expect(note).toHaveCount(0);
    await gold.click();
    await expect(gold).toHaveAttribute("aria-expanded", "true");
    for (const line of lines)
      await expect(note.getByText(line, { exact: true })).toBeVisible();
    await food.click();
    await expect(food).toHaveAttribute("aria-expanded", "true");
    await expect(gold).toHaveAttribute("aria-expanded", "false");
    await expect(note).toHaveCount(1);
    await expect(note).not.toContainText("Table or measure: G02.");
    await food.click();
    await expect(note).toHaveCount(0);
  });

  test('acceptance row 8: "Why this badge"', async ({ page }) => {
    await openMap(page, "?r=11703");
    const why = panel(page).locator("details");
    await expect(why).toHaveAttribute("open", "");
    await expect(why.locator("summary")).toHaveText("Why this badge");
    const checks = why.getByTestId("check");
    await expect(checks).toHaveCount(2);
    await expect(checks.nth(0)).toHaveAttribute("data-pass", "true");
    await expect(checks.nth(1)).toHaveAttribute("data-pass", "true");
    await expect(checks.nth(0)).toContainText("5.76");
    await expect(checks.nth(1)).toContainText("4.10");
    await expect(why).toContainText(
      "Both conditions pass. No other badge rule passes here.",
    );
    await expect(why).toContainText(
      "The Indigenous population share is never used by a badge.",
    );
  });

  test("acceptance row 9: no data", async ({ page }) => {
    await openMap(page, "?r=90101");
    const ratio = row(page, "price_to_income");
    await expect(ratio).toContainText("no data");
    await expect(ratio).toContainText("not published for this region");
    await expect(ratio.getByTestId("track")).toHaveCount(0);
    const housing = yieldButton(page, "Housing");
    await expect(housing).toContainText("–");
    await expect(housing).toContainText("no data");
  });

  test("acceptance row 10: nothing to scroll for the first answers", async ({
    page,
  }) => {
    await openMap(page, "?r=11703");
    await page.waitForTimeout(500); // past `rise`
    const body = panelBody(page);
    expect(await body.evaluate((el) => el.scrollTop)).toBe(0);
    const line = (await panel(page).getByTestId("yields-line").boundingBox())!;
    const bodyBox = (await body.boundingBox())!;
    expect(line.y + line.height).toBeLessThanOrEqual(
      bodyBox.y + bodyBox.height,
    );
  });

  test("acceptance row 11: the panel scrolls and the map does not", async ({
    page,
  }) => {
    await openMap(page, "?r=11703");
    await page.waitForTimeout(500);
    const body = panelBody(page);
    const box = (await body.boundingBox())!;
    const [s0] = await viewText(page);
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.wheel(0, 400);
    await expect
      .poll(() => body.evaluate((el) => el.scrollTop))
      .toBeGreaterThan(0);
    await settle(page);
    expect((await viewText(page))[0]).toBe(s0);

    const [, cx0] = await viewText(page);
    await new Pointer(page, false).drag(
      { x: box.x + 60, y: box.y + box.height / 2 },
      { x: box.x - 300, y: box.y + box.height / 2 },
    );
    await settle(page);
    expect((await viewText(page))[1]).toBe(cx0);

    const style = await body.evaluate((el) => {
      const cs = getComputedStyle(el);
      return { pointer: cs.pointerEvents, touch: cs.touchAction };
    });
    expect(style.pointer).not.toBe("none");
    expect(style.touch).toBe("pan-y");
  });

  test("acceptance row 12: the controls keep clear", async ({ page }) => {
    await page.setViewportSize({ width: 1024, height: 768 });
    const map = await openMap(page, "?r=11703");
    await expect(panel(page)).toBeVisible();
    const p = (await panel(page).boundingBox())!;
    for (const control of [
      page.getByRole("button", { name: "Zoom in", exact: true }),
      page.getByRole("button", { name: "Zoom out", exact: true }),
      page.getByTestId("pill"),
      page.getByTestId("chips"),
    ]) {
      const box = (await control.boundingBox())!;
      expect(
        meets(box, p),
        await control.evaluate((el) => el.outerHTML.slice(0, 60)),
      ).toBe(false);
    }
    const chip = page
      .getByTestId("chips")
      .getByRole("radio", { name: "Gold", exact: true });
    await chip.click();
    await expect(map).toHaveAttribute("data-layer", "gold");
    await expect(panel(page)).toHaveAttribute("data-region", "11703");
  });

  test("acceptance row 14: the five pictures are in reports/panel/", () => {
    const dir = join(__dirname, "..", "reports", "panel");
    for (const [name, width, height] of [
      ["1440x900-sydney.png", 1440, 900],
      ["1440x900-sydney-money.png", 1440, 900],
      ["1024x768-sydney.png", 1024, 768],
      ["1024x768-sydney-money.png", 1024, 768],
      ["1440x900-christmas-housing.png", 1440, 900],
    ] as const) {
      const path = join(dir, name);
      expect(existsSync(path), path).toBe(true);
      const png = readPng(readFileSync(path));
      expect([png.width, png.height]).toEqual([width, height]);
    }
  });
});
