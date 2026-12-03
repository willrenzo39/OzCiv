// Session 5.1e's acceptance rows 3 to 11, on the built site: compare (PHASES §7). "At three sizes"
// (shared ruling 13): the desktop project at 1,440 × 900 and at 1,024 × 768, and the phone project.
// A row that sets the window's size runs on the desktop project only; a touch row on the phone
// project only. Touch rows start at least 12 px from any control they are not aimed at. Where a row
// needs a neighbouring region, it is found with src/lib/arrows.ts.
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, test, type Locator, type Page } from "@playwright/test";
import { ARROW_KEYS, arrowTarget, type ArrowKey } from "../src/lib/arrows";
import { KIND_INSET, KIND_LAND } from "../src/lib/data";
import { regionIndexOf } from "../src/lib/topology";
import {
  data,
  hexOnPage,
  hexUnder,
  isPhone,
  mapRoot,
  openMap,
  Pointer,
  topo,
  viewport,
} from "./map-helpers";

type Box = { x: number; y: number; width: number; height: number };
type Point = { x: number; y: number };

const NOTICE = "Pick a second tile on the map, or search for one.";

const panel = (page: Page) => page.getByTestId("panel");
const head = (page: Page) => page.getByTestId("panel-head");
const notice = (page: Page) => page.getByTestId("picking-notice");
const compareHead = (page: Page) => page.getByTestId("compare-head");
const field = (page: Page) =>
  page.getByRole("combobox", { name: "Search regions and places" });
const compareButton = (page: Page) =>
  page.getByRole("button", {
    name: "Compare with another region",
    exact: true,
  });
const closeCompare = (page: Page) =>
  head(page).getByRole("button", { name: "Close compare", exact: true });
const cancelButton = (page: Page) =>
  page.getByRole("button", { name: "Cancel", exact: true });
const closePanel = (page: Page) =>
  page.getByRole("button", { name: "Close panel", exact: true });

/** Past the sheet's move, any pan that keeps a tile in view, and the settle after them. */
const SETTLED = 1200;

const SIZES = [
  { name: "1440x900", width: 1440, height: 900 },
  { name: "1024x768", width: 1024, height: 768 },
  { name: "phone", width: 0, height: 0 },
] as const;

async function atSize(
  page: Page,
  size: (typeof SIZES)[number],
  phone: boolean,
) {
  test.skip(phone !== (size.name === "phone"), "a row for the other project");
  if (size.width)
    await page.setViewportSize({ width: size.width, height: size.height });
}

async function boxOf(locator: Locator): Promise<Box> {
  const box = await locator.boundingBox();
  if (!box) throw new Error("no box");
  return box;
}

function inside(a: Box, b: Box): boolean {
  return (
    a.x >= b.x - 0.5 &&
    a.y >= b.y - 0.5 &&
    a.x + a.width <= b.x + b.width + 0.5 &&
    a.y + a.height <= b.y + b.height + 0.5
  );
}

function meets(a: Box, b: Box): boolean {
  return (
    a.x < b.x + b.width &&
    b.x < a.x + a.width &&
    a.y < b.y + b.height &&
    b.y < a.y + a.height
  );
}

/** The map area in page pixels, drawn in by `inset` on each side. */
async function mapArea(page: Page, inset = 24) {
  const vp = await viewport(page);
  return {
    x0: vp.x + inset,
    x1: vp.x + vp.width - vp.bands.right - inset,
    y0: vp.y + vp.bands.top + inset,
    y1: vp.y + vp.height - vp.bands.bottom - inset,
  };
}

/**
 * A region next to `code` by an arrow key (src/lib/arrows.ts) whose seat hex is in the map area,
 * with the point of that hex's centre on the page.
 */
async function neighbourOnScreen(
  page: Page,
  code = "11703",
): Promise<{ code: string; p: Point }> {
  const from = regionIndexOf(topo, code);
  const area = await mapArea(page);
  for (const key of ARROW_KEYS as readonly ArrowKey[]) {
    const to = arrowTarget(data, from, key);
    if (to < 0) continue;
    const seat = data.regions.regions[to].seatHex;
    const p = await hexOnPage(page, seat);
    if (p.x < area.x0 || p.x > area.x1 || p.y < area.y0 || p.y > area.y1)
      continue;
    if ((await hexUnder(page, p.x, p.y)) !== seat) continue;
    return { code: data.regions.regions[to].code, p };
  }
  throw new Error(`no neighbour of ${code} in the map area`);
}

/** A point of the map area over sea (no land or inset hex). */
async function seaInArea(page: Page): Promise<Point> {
  const area = await mapArea(page);
  for (let y = area.y0; y <= area.y1; y += 20)
    for (let x = area.x0; x <= area.x1; x += 20) {
      const id = await hexUnder(page, x, y);
      if (id < 0) return { x, y };
      const kind = data.hexes.kind[id];
      if (kind !== KIND_LAND && kind !== KIND_INSET) return { x, y };
    }
  throw new Error("no sea in the map area");
}

/** Starts picking: the `c` key on the desktop project, the head's button on the phone project. */
async function startPicking(page: Page, phone: boolean) {
  if (phone) {
    // The sheet may still be moving back to half from the last picking.
    await page.waitForTimeout(SETTLED);
    const b = await boxOf(compareButton(page));
    await new Pointer(page, true).click(b.x + b.width / 2, b.y + b.height / 2);
  } else await page.keyboard.press("c");
  await expect(notice(page)).toBeVisible();
  await expect(notice(page)).toContainText(NOTICE);
  await expect(panel(page)).toHaveAttribute("data-picking", "true");
  // On a phone the sheet is moving to the peek: a box read now would be where it was.
  if (phone) await page.waitForTimeout(SETTLED);
}

async function expectNotPicking(page: Page) {
  await expect(notice(page)).toBeHidden();
  await expect(panel(page)).not.toHaveAttribute("data-picking", "true");
  await expect(mapRoot(page)).toHaveAttribute("data-selected", "11703");
}

/** A diamond's centre as a share of its track's width, in px from where it should be. */
async function diamondOff(track: Locator, side: "a" | "b", position: number) {
  const t = await boxOf(track);
  const d = await boxOf(track.getByTestId(`diamond-${side}`));
  return Math.abs(d.x + d.width / 2 - (t.x + (t.width * position) / 100));
}

for (const size of SIZES) {
  test(`acceptance row 3: journey 4 (${size.name})`, async ({ page }, info) => {
    const phone = isPhone(info);
    await atSize(page, size, phone);
    await openMap(page, "?r=11703");
    await page.waitForTimeout(SETTLED);
    await startPicking(page, phone);
    await field(page).fill("melbourne city");
    await expect(page.getByRole("option").first()).toContainText(
      "Melbourne City",
    );
    await page.waitForTimeout(SETTLED);
    const sBefore = await mapRoot(page).getAttribute("data-s");
    await field(page).press("Enter");
    await expect(panel(page)).toHaveAttribute("data-compare", "20604");
    await expect(mapRoot(page)).toHaveAttribute("data-compare", "20604");
    await expect(page).toHaveURL(/[?&]vs=20604(&|$)/);
    // Ruling 9: a result while picking becomes B and does not fly.
    expect(await mapRoot(page).getAttribute("data-s")).toBe(sBefore);
    await page.waitForTimeout(SETTLED);
    expect(await mapRoot(page).getAttribute("data-s")).toBe(sBefore);
    await expect(
      compareHead(page).getByRole("heading", {
        level: 2,
        name: "Melbourne City",
      }),
    ).toBeFocused();
    const a = compareHead(page).getByTestId("compare-a");
    const b = compareHead(page).getByTestId("compare-b");
    await expect(a.getByTestId("letter")).toHaveText("A");
    await expect(a.getByRole("heading", { level: 2 })).toHaveText(
      "Sydney Inner City",
    );
    await expect(b.getByTestId("letter")).toHaveText("B");
    await expect(b.getByRole("heading", { level: 2 })).toHaveText(
      "Melbourne City",
    );
    const aBox = await boxOf(a);
    const bBox = await boxOf(b);
    expect(aBox.y).toBeLessThan(bBox.y);

    const row = panel(page).locator(
      '[data-metric="median_household_income_weekly"]',
    );
    const va = await boxOf(row.getByTestId("value-a"));
    const vb = await boxOf(row.getByTestId("value-b"));
    await expect(row.getByTestId("value-a")).toContainText("$2,222");
    await expect(row.getByTestId("value-b")).toContainText("$1,677");
    expect(va.y).toBeLessThan(vb.y);
    const track = row.getByTestId("track");
    expect(await diamondOff(track, "a", 84.7)).toBeLessThanOrEqual(1);
    expect(await diamondOff(track, "b", 49.7)).toBeLessThanOrEqual(1);
  });
}

test("acceptance row 4: picking by a click", async ({ page }, info) => {
  test.skip(isPhone(info), "a row that sets the window's size");
  await page.setViewportSize({ width: 1440, height: 900 });
  await openMap(page, "?r=11703");
  await page.waitForTimeout(SETTLED);
  await page.keyboard.press("c");
  await expect(notice(page)).toBeVisible();
  // A's own tile does nothing.
  const own = await hexOnPage(page, 11169);
  expect(data.hexes.region[11169]).toBe(regionIndexOf(topo, "11703"));
  await page.mouse.click(own.x, own.y);
  await page.waitForTimeout(500);
  await expect(notice(page)).toBeVisible();
  await expect(panel(page)).toHaveAttribute("data-picking", "true");
  await expect(mapRoot(page)).toHaveAttribute("data-compare", "");
  await expect(mapRoot(page)).toHaveAttribute("data-selected", "11703");

  const n = await neighbourOnScreen(page);
  await page.mouse.click(n.p.x, n.p.y);
  await expect(mapRoot(page)).toHaveAttribute("data-compare", n.code);
  await expect(panel(page)).toHaveAttribute("data-compare", n.code);
  await expect(mapRoot(page)).toHaveAttribute("data-selected", "11703");
});

for (const size of SIZES)
  test(`acceptance row 5: ending picking (${size.name})`, async ({
    page,
  }, info) => {
    const phone = isPhone(info);
    await atSize(page, size, phone);
    await openMap(page, "?r=11703");
    await page.waitForTimeout(SETTLED);

    await startPicking(page, phone);
    await page.keyboard.press("Escape");
    await expectNotPicking(page);

    await startPicking(page, phone);
    await page.keyboard.press("c");
    await expectNotPicking(page);

    await startPicking(page, phone);
    const cancel = await boxOf(cancelButton(page));
    await new Pointer(page, phone).click(
      cancel.x + cancel.width / 2,
      cancel.y + cancel.height / 2,
    );
    await expectNotPicking(page);

    await startPicking(page, phone);
    await page.waitForTimeout(SETTLED);
    const sea = await seaInArea(page);
    await new Pointer(page, phone).click(sea.x, sea.y);
    await expectNotPicking(page);
    if (phone) await expect(panel(page)).toHaveAttribute("data-sheet", "half");
  });

for (const size of SIZES)
  test(`acceptance row 6: closing the compare view (${size.name})`, async ({
    page,
  }, info) => {
    const phone = isPhone(info);
    await atSize(page, size, phone);
    await openMap(page, "?r=11703&vs=20604");
    await expect(compareHead(page)).toBeVisible();
    // Past the sheet's rise on a phone, so the box read is where the button stays.
    await page.waitForTimeout(SETTLED);
    const box = await boxOf(closeCompare(page));
    expect(Math.round(box.width)).toBe(36);
    expect(Math.round(box.height)).toBe(36);
    await new Pointer(page, phone).click(
      box.x + box.width / 2,
      box.y + box.height / 2,
    );
    await expect(compareHead(page)).toBeHidden();
    await expect(panel(page)).toHaveAttribute("data-compare", "");
    await expect(panel(page).getByText("Why this badge")).toBeVisible();
    await expect(mapRoot(page)).toHaveAttribute("data-selected", "11703");
    await expect(page).not.toHaveURL(/[?&]vs=/);

    await openMap(page, "?r=11703&vs=20604");
    await expect(compareHead(page)).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(compareHead(page)).toBeHidden();
    await expect(panel(page).getByText("Why this badge")).toBeVisible();
    await expect(page).not.toHaveURL(/[?&]vs=/);
    await page.keyboard.press("Escape");
    await expect(mapRoot(page)).toHaveAttribute("data-selected", "");
    await expect(panel(page)).toBeHidden();

    await openMap(page, "?r=11703&vs=20604");
    await expect(compareHead(page)).toBeVisible();
    await page.waitForTimeout(SETTLED);
    const close = await boxOf(closePanel(page));
    await new Pointer(page, phone).click(
      close.x + close.width / 2,
      close.y + close.height / 2,
    );
    await expect(panel(page)).toBeHidden();
    await expect(mapRoot(page)).toHaveAttribute("data-selected", "");
    await expect(mapRoot(page)).toHaveAttribute("data-compare", "");
    // PHASES 5.2c, ruling 9: with no region the path is `/` (the region is no longer `r=`).
    await expect.poll(() => new URL(page.url()).pathname).toBe("/");
    await expect(page).not.toHaveURL(/[?&](vs|r)=/);
  });

for (const size of SIZES)
  test(`acceptance row 7: a cold open (${size.name})`, async ({
    page,
  }, info) => {
    await atSize(page, size, isPhone(info));
    await openMap(page, "?r=11703&vs=20604");
    await expect(compareHead(page)).toBeVisible();
    await expect(panel(page)).toHaveAttribute("data-compare", "20604");
    await expect(mapRoot(page)).toHaveAttribute("data-compare", "20604");

    await openMap(page, "?vs=20604");
    await expect(mapRoot(page)).toHaveAttribute("data-selected", "");
    await expect(panel(page)).toBeHidden();
    await page.waitForTimeout(SETTLED);
    await expect(page).not.toHaveURL(/[?&]vs=/);

    await openMap(page, "?r=11703&vs=11703");
    await expect(panel(page)).toBeVisible();
    await expect(panel(page)).toHaveAttribute("data-region", "11703");
    await expect(panel(page)).toHaveAttribute("data-compare", "");
    await expect(compareHead(page)).toBeHidden();
    await page.waitForTimeout(SETTLED);
    await expect(page).not.toHaveURL(/[?&]vs=/);
  });

test("acceptance row 8: the second outline", async ({ page }, info) => {
  test.skip(isPhone(info), "a row that sets the window's size");
  await page.setViewportSize({ width: 1440, height: 900 });
  const overlay = async (query: string) => {
    await openMap(page, query);
    await page.waitForTimeout(SETTLED);
    return mapRoot(page)
      .locator("canvas")
      .nth(1)
      .evaluate((c) => (c as HTMLCanvasElement).toDataURL());
  };
  const v = "v=39.50,149.82,62.00";
  const withB = await overlay(`?r=11703&vs=20604&${v}`);
  const withoutB = await overlay(`?r=11703&${v}`);
  expect(withB).not.toBe(withoutB);
});

test("acceptance row 9: on a phone", async ({ page }, info) => {
  test.skip(!isPhone(info), "a phone row");
  await openMap(page, "?r=11703");
  await page.waitForTimeout(SETTLED);
  const cmp = await boxOf(compareButton(page));
  expect(cmp.width).toBeGreaterThanOrEqual(36);
  expect(cmp.height).toBeGreaterThanOrEqual(36);
  await startPicking(page, true);
  await expect(panel(page)).toHaveAttribute("data-sheet", "peek");
  await page.waitForTimeout(SETTLED);
  expect(inside(await boxOf(notice(page)), await boxOf(panel(page)))).toBe(
    true,
  );
  const cancel = await boxOf(cancelButton(page));
  expect(cancel.width).toBeGreaterThanOrEqual(36);
  expect(cancel.height).toBeGreaterThanOrEqual(36);
  expect(inside(cancel, await boxOf(panel(page)))).toBe(true);

  const n = await neighbourOnScreen(page);
  await new Pointer(page, true).click(n.p.x, n.p.y);
  await expect(panel(page)).toHaveAttribute("data-compare", n.code);
  await expect(panel(page)).toHaveAttribute("data-sheet", "half");
  const close = await boxOf(closeCompare(page));
  expect(close.width).toBeGreaterThanOrEqual(36);
  expect(close.height).toBeGreaterThanOrEqual(36);
});

test("acceptance row 10: the five pictures", async ({}, info) => {
  test.skip(isPhone(info), "one check of the files is enough");
  const dir = join(__dirname, "..", "reports", "panel");
  for (const name of [
    "1440x900-compare",
    "1024x768-compare",
    "390x844-compare",
    "1440x900-picking",
    "888x378-compare",
  ]) {
    const file = join(dir, `${name}.png`);
    expect(existsSync(file), file).toBe(true);
    expect(readFileSync(file).subarray(1, 4).toString()).toBe("PNG");
  }
});

test("acceptance row 11: a sideways window", async ({ page }, info) => {
  test.skip(isPhone(info), "a row that sets the window's size");
  await page.setViewportSize({ width: 888, height: 378 });
  await openMap(page, "?r=11703");
  await page.waitForTimeout(SETTLED);
  await expect(page.getByTestId("panel-foot")).toBeHidden();
  const named = panel(page).getByRole("button", { name: /^Compare/ });
  await expect(named).toHaveCount(1);
  await expect(named).toHaveAccessibleName("Compare with another region");
  const cmp = await boxOf(named);
  expect(Math.round(cmp.width)).toBe(36);
  expect(Math.round(cmp.height)).toBe(36);
  expect(meets(cmp, await boxOf(closePanel(page)))).toBe(false);
  await named.click();
  await expect(notice(page)).toBeVisible();
  expect(inside(await boxOf(notice(page)), await boxOf(panel(page)))).toBe(
    true,
  );
  await expect(panel(page)).toHaveAttribute("data-picking", "true");
  await expect(mapRoot(page)).toHaveAttribute("data-bands", "96,344,52");

  await field(page).fill("melbourne city");
  await expect(page.getByRole("option").first()).toContainText(
    "Melbourne City",
  );
  await field(page).press("Enter");
  await expect(mapRoot(page)).toHaveAttribute("data-compare", "20604");
  await expect(compareHead(page)).toBeVisible();
  await expect(panel(page)).toHaveAttribute("data-sheet", "");
  expect(Math.round((await boxOf(panel(page))).width)).toBe(344);

  await openMap(page, "?r=11703&vs=20604");
  await expect(compareHead(page)).toBeVisible();
  await expect(panel(page)).toHaveAttribute("data-compare", "20604");
});

// What the code review found (each run red before its fix).

test("review: on a phone the bands are the half sheet's as soon as B is chosen", async ({
  page,
}, info) => {
  test.skip(!isPhone(info), "a phone row");
  await openMap(page, "?r=11703");
  await page.waitForTimeout(SETTLED);
  const halfBands = await mapRoot(page).getAttribute("data-bands");
  await startPicking(page, true);
  await expect(mapRoot(page)).toHaveAttribute("data-bands", "96,0,236");
  const n = await neighbourOnScreen(page);
  await new Pointer(page, true).click(n.p.x, n.p.y);
  // At once, while the sheet is still rising (5.1c, ruling 6, as for a first selection), so shared
  // ruling 4 keeps B in view for the map area the half sheet leaves.
  expect(await mapRoot(page).getAttribute("data-bands")).toBe(halfBands);
});

test("review: starting to pick does not stop the pan that keeps A in view", async ({
  page,
}, info) => {
  test.skip(isPhone(info), "a row that sets the window's size");
  await page.setViewportSize({ width: 1440, height: 900 });
  await openMap(page);
  const vp = await viewport(page);
  // A land hex whose centre is more than 30 px inside the right 404 px: the panel will cover it.
  let hit: { id: number; x: number; y: number } | null = null;
  for (let y = vp.y + 120; y < vp.y + vp.height - 120 && !hit; y += 10)
    for (let x = vp.x + vp.width - 374; x < vp.x + vp.width - 60; x += 10) {
      const id = await hexUnder(page, x, y);
      if (id >= 0 && data.hexes.kind[id] === KIND_LAND) {
        hit = { id, x, y };
        break;
      }
    }
  if (!hit) throw new Error("no land under the panel's band");
  await page.mouse.click(hit.x, hit.y);
  await page.keyboard.press("c");
  await expect(notice(page)).toBeVisible();
  await page.waitForTimeout(SETTLED);
  const p = await hexOnPage(page, hit.id);
  const area = await mapArea(page, 0);
  expect(p.x).toBeLessThanOrEqual(area.x1);
});

test("review: closing the compare view with the focus in it puts the focus on the map", async ({
  page,
}, info) => {
  test.skip(isPhone(info), "a row that sets the window's size");
  await page.setViewportSize({ width: 1440, height: 900 });
  await openMap(page, "?r=11703");
  await page.waitForTimeout(SETTLED);
  await page.keyboard.press("c");
  await field(page).fill("melbourne city");
  await expect(page.getByRole("option").first()).toContainText(
    "Melbourne City",
  );
  await field(page).press("Enter");
  await expect(
    compareHead(page).getByRole("heading", { name: "Melbourne City" }),
  ).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(compareHead(page)).toBeHidden();
  await expect(mapRoot(page)).toBeFocused();

  // The same for Cancel, which goes with the notice.
  await page.keyboard.press("c");
  await cancelButton(page).focus();
  await page.keyboard.press("Enter");
  await expect(notice(page)).toBeHidden();
  await expect(mapRoot(page)).toBeFocused();
});

test("review: the footer reads Close compare in the compare view", async ({
  page,
}, info) => {
  test.skip(isPhone(info), "a row that sets the window's size");
  await page.setViewportSize({ width: 1440, height: 900 });
  await openMap(page, "?r=11703&vs=20604");
  // PHASES 5.2c, ruling 9: the footer has two buttons; Compare is the first.
  const foot = page.getByTestId("panel-foot").getByRole("button").first();
  await expect(foot).toHaveAccessibleName("Close compare");
  await foot.click();
  await expect(compareHead(page)).toBeHidden();
  await expect(foot).toHaveAccessibleName("Compare");
  await foot.click();
  await expect(notice(page)).toBeVisible();
});
