// Session 5.1d's acceptance rows 4 to 10, on the built site: search, the arrow keys and `/`
// (PHASES §7). "At three sizes" (shared ruling 13): the desktop project at 1,440 × 900 and at
// 1,024 × 768, and the phone project. A row that sets the window's size runs on the desktop project
// only; a touch row on the phone project only. Touch rows start at least 12 px from any control they
// are not aimed at.
import { expect, test, type Locator, type Page } from "@playwright/test";
import { arrowTarget, nearestRegionTo } from "../src/lib/arrows";
import { hexCentre } from "../src/lib/hex";
import { regionIndexOf } from "../src/lib/topology";
import {
  areaMiddle,
  mapToScreen,
  regionView,
  territoryBox,
} from "../src/lib/view";
import {
  data,
  isPhone,
  mapRoot,
  mapState,
  openMap,
  Pointer,
  topo,
  viewport,
  viewText,
} from "./map-helpers";

type Box = { x: number; y: number; width: number; height: number };

const field = (page: Page) =>
  page.getByRole("combobox", { name: "Search regions and places" });
const list = (page: Page) => page.getByRole("listbox");
const options = (page: Page) => page.getByRole("option");
const panel = (page: Page) => page.getByTestId("panel");
const regionName = (page: Page) =>
  panel(page).getByRole("heading", { level: 2 });
const clearButton = (page: Page) =>
  page.getByRole("button", { name: "Clear search", exact: true });

/** Past the fly (600 ms), the sheet's rise and the settle after them. */
const SETTLED = 1200;

const SIZES = [
  { name: "1440x900", width: 1440, height: 900 },
  { name: "1024x768", width: 1024, height: 768 },
  { name: "phone", width: 0, height: 0 },
] as const;

/** Runs a row at one of the three sizes (shared ruling 13), skipping it on the other project. */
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

async function expectRegionView(page: Page, code: string) {
  const vp = await viewport(page);
  const want = regionView(
    vp,
    territoryBox(data, topo, regionIndexOf(topo, code)),
  );
  const [s, cx, cy] = (await viewText(page)).map(Number);
  expect(Math.abs(s - want.s)).toBeLessThanOrEqual(0.011);
  expect(Math.abs(cx - want.cx)).toBeLessThanOrEqual(0.011);
  expect(Math.abs(cy - want.cy)).toBeLessThanOrEqual(0.011);
}

for (const size of SIZES) {
  test(`acceptance row 4: journey 1 (${size.name})`, async ({ page }, info) => {
    await atSize(page, size, isPhone(info));
    await openMap(page);
    await field(page).fill("Byron");
    await expect(options(page)).toHaveCount(1);
    await expect(options(page).first()).toContainText(
      "Richmond Valley - Coastal",
    );
    await expect(options(page).first()).toContainText(
      "Byron Bay · New South Wales",
    );
    await field(page).press("Enter");
    await expect(mapRoot(page)).toHaveAttribute("data-selected", "11201");
    await expect(panel(page)).toBeVisible();
    await expect(regionName(page)).toHaveText("Richmond Valley - Coastal");
    if (size.name === "phone")
      await expect(panel(page)).toHaveAttribute("data-sheet", "half");
    await page.waitForTimeout(SETTLED);
    await expectRegionView(page, "11201");
    await expect(field(page)).toHaveValue("");
    await expect(list(page)).toBeHidden();
    await expect(regionName(page)).toBeFocused();
  });

  test(`acceptance row 5: the keys in the list (${size.name})`, async ({
    page,
  }, info) => {
    await atSize(page, size, isPhone(info));
    await openMap(page);
    await field(page).fill("syd");
    await expect(options(page)).toHaveCount(4);
    // Ruling 1 (Fable's check): the listbox is named "Search results".
    await expect(
      page.getByRole("listbox", { name: "Search results", exact: true }),
    ).toBeVisible();
    const names = await options(page).evaluateAll((els) =>
      els.map((el) => el.querySelector("[data-name]")?.textContent ?? ""),
    );
    expect(names).toEqual([
      "Sydney Inner City",
      "North Sydney - Mosman",
      "Marrickville - Sydenham - Petersham",
      "Auburn",
    ]);
    await expect(options(page).first()).toHaveAttribute(
      "aria-selected",
      "true",
    );
    await field(page).press("ArrowDown");
    await field(page).press("ArrowDown");
    await field(page).press("Enter");
    await expect(mapRoot(page)).toHaveAttribute("data-selected", "11702");

    await field(page).fill("syd");
    await expect(list(page)).toBeVisible();
    // The second option is made active before Esc, so the first being active after ArrowDown is
    // the reopening's doing.
    await field(page).press("ArrowDown");
    await expect(options(page).nth(1)).toHaveAttribute("aria-selected", "true");
    await field(page).press("Escape");
    await expect(list(page)).toBeHidden();
    await expect(field(page)).toHaveValue("syd");
    // Fable's check: ArrowDown opens the closed list with the first option active, and does not
    // move to the second.
    await field(page).press("ArrowDown");
    await expect(options(page)).toHaveCount(4);
    await expect(options(page).first()).toHaveAttribute(
      "aria-selected",
      "true",
    );
    await expect(field(page)).toHaveAttribute(
      "aria-activedescendant",
      (await options(page).first().getAttribute("id")) ?? "",
    );
    await field(page).press("Escape");
    await expect(list(page)).toBeHidden();
    await field(page).press("Escape");
    await expect(field(page)).toHaveValue("");
    await expect(field(page)).toBeFocused();
    await field(page).press("Escape");
    await expect(mapRoot(page)).toBeFocused();
    await expect(mapRoot(page)).toHaveAttribute("data-selected", "11702");
    await page.keyboard.press("/");
    await expect(field(page)).toBeFocused();
  });

  test(`acceptance row 6: nothing found, and more than eight (${size.name})`, async ({
    page,
  }, info) => {
    await atSize(page, size, isPhone(info));
    await openMap(page);
    await field(page).fill("zzz");
    await expect(page.getByText("No region or place matches.")).toBeVisible();
    await expect(
      page.getByText(
        "Search knows the 340 regions, the 921 places listed inside them and the 40 wonders.",
      ),
    ).toBeVisible();
    await expect(options(page)).toHaveCount(0);
    await field(page).fill("st");
    await expect(options(page)).toHaveCount(8);
    await expect(page.getByText("15 more. Keep typing.")).toBeVisible();
    await field(page).fill("b");
    await expect(list(page)).toBeHidden();
    await expect(page.getByText("No region or place matches.")).toBeHidden();
  });
}

/** A point in the map area under the list and above the sheet (or the foot), clear of both by 12 px. */
async function mapPointClearOfList(page: Page) {
  const vp = await viewport(page);
  const listBox = await boxOf(page.getByTestId("search-list"));
  const foot = vp.y + vp.height - vp.bands.bottom;
  const y = Math.round((listBox.y + listBox.height + foot) / 2);
  expect(y).toBeGreaterThan(listBox.y + listBox.height + 12);
  expect(y).toBeLessThan(foot - 12);
  return { x: Math.round(vp.x + (vp.width - vp.bands.right) / 2), y };
}

for (const size of SIZES)
  test(`acceptance row 7: closing it by touch (${size.name})`, async ({
    page,
  }, info) => {
    const phone = isPhone(info);
    await atSize(page, size, phone);
    await openMap(page, "?r=11703");
    await page.waitForTimeout(SETTLED);
    await field(page).fill("syd");
    await expect(list(page)).toBeVisible();
    const before = await mapState(page);
    const p = await mapPointClearOfList(page);
    await new Pointer(page, phone).click(p.x, p.y);
    await expect(list(page)).toBeHidden();
    await expect(field(page)).not.toBeFocused();
    await page.waitForTimeout(500);
    const after = await mapState(page);
    expect(after.selected).toBe("11703");
    expect(after.cx).toBe(before.cx);
    expect(after.s).toBe(before.s);

    await field(page).fill("syd");
    const clear = await boxOf(clearButton(page));
    expect(clear.width).toBeGreaterThanOrEqual(36);
    expect(clear.height).toBeGreaterThanOrEqual(36);
    await new Pointer(page, phone).click(
      clear.x + clear.width / 2,
      clear.y + clear.height / 2,
    );
    await expect(field(page)).toHaveValue("");
    await expect(field(page)).toBeFocused();
  });

test("acceptance row 8: the field on a phone", async ({ page }, info) => {
  test.skip(!isPhone(info), "a phone row");
  await openMap(page, "?r=11703");
  await expect(panel(page)).toHaveAttribute("data-sheet", "half");
  await page.waitForTimeout(SETTLED);
  const fontSize = await field(page).evaluate((el) =>
    parseFloat(getComputedStyle(el).fontSize),
  );
  expect(fontSize).toBeGreaterThanOrEqual(16);
  await field(page).fill("st");
  await expect(options(page)).toHaveCount(8);
  const win = page.viewportSize();
  if (!win) throw new Error("no viewport");
  const listBox = await boxOf(page.getByTestId("search-list"));
  const bar = await boxOf(page.getByRole("banner"));
  expect(listBox.x).toBeGreaterThanOrEqual(0);
  expect(listBox.y).toBeGreaterThanOrEqual(bar.y + bar.height);
  expect(listBox.x + listBox.width).toBeLessThanOrEqual(win.width);
  expect(listBox.y + listBox.height).toBeLessThanOrEqual(win.height);
  for (const option of await options(page).all()) {
    await option.scrollIntoViewIfNeeded();
    const b = await boxOf(option);
    expect(b.height).toBeGreaterThanOrEqual(44);
    const hit = await page.evaluate(
      ({ x, y }) => {
        const el = document.elementFromPoint(x, y);
        return el?.closest('[role="option"]')?.id ?? null;
      },
      { x: b.x + b.width / 2, y: b.y + b.height / 2 },
    );
    expect(hit).toBe(await option.getAttribute("id"));
  }
});

test("ruling 6: the list takes the pointer and scrolls", async ({
  page,
}, info) => {
  test.skip(!isPhone(info), "a phone row");
  await openMap(page);
  await field(page).fill("st");
  const style = await page.getByTestId("search-list").evaluate((el) => {
    const cs = getComputedStyle(el);
    return {
      pointerEvents: cs.pointerEvents,
      overflowY: cs.overflowY,
      touchAction: cs.touchAction,
    };
  });
  expect(style.pointerEvents).not.toBe("none");
  expect(style.overflowY).toBe("auto");
  expect(style.touchAction).toBe("pan-y");
});

test("acceptance row 9: the arrow keys", async ({ page }, info) => {
  test.skip(isPhone(info), "a row that sets the window's size");
  await page.setViewportSize({ width: 1440, height: 900 });
  await openMap(page, "?r=11703");
  await mapRoot(page).focus();
  await page.keyboard.press("ArrowLeft");
  await expect(mapRoot(page)).toHaveAttribute("data-selected", "11702");
  await expect(panel(page)).toHaveAttribute("data-region", "11702");

  await openMap(page, "?r=11703");
  await mapRoot(page).focus();
  await page.keyboard.press("ArrowRight");
  await expect(mapRoot(page)).toHaveAttribute("data-selected", "10803");
  await page.waitForTimeout(SETTLED);
  const vp = await viewport(page);
  const st = await mapState(page);
  const seat = data.regions.regions[regionIndexOf(topo, "10803")].seatHex;
  const c = hexCentre(data.hexes.q[seat], data.hexes.r[seat]);
  const p = mapToScreen(st, vp, c.x, c.y);
  expect(p.x).toBeGreaterThanOrEqual(0);
  expect(p.x).toBeLessThanOrEqual(vp.width - vp.bands.right);
  expect(p.y).toBeGreaterThanOrEqual(vp.bands.top);
  expect(p.y).toBeLessThanOrEqual(vp.height - vp.bands.bottom);

  // In the layer rail the arrow keys are the rail's own.
  const layerBefore = st.layer;
  await page.getByRole("radio", { checked: true }).first().focus();
  await page.keyboard.press("ArrowDown");
  await expect(mapRoot(page)).not.toHaveAttribute("data-layer", layerBefore);
  await expect(mapRoot(page)).toHaveAttribute("data-selected", "10803");

  // With nothing selected: the region whose seat hex centre is nearest the middle of the map area.
  await openMap(page);
  await mapRoot(page).focus();
  const vp0 = await viewport(page);
  const want =
    data.regions.regions[
      nearestRegionTo(data, areaMiddle(vp0, await mapState(page)))
    ].code;
  await page.keyboard.press("ArrowRight");
  await expect(mapRoot(page)).toHaveAttribute("data-selected", want);
  // The arrow keys' targets are arrows.ts's (row 3 holds its rules).
  expect(arrowTarget(data, regionIndexOf(topo, "11703"), "ArrowRight")).toBe(
    regionIndexOf(topo, "10803"),
  );
});

/** Records every view (`data-s`, `data-cx`, `data-cy`) the map root carries from now on. */
async function recordS(page: Page) {
  await mapRoot(page).evaluate((el) => {
    const w = window as unknown as { __sSeen: string[]; __viewSeen: string[] };
    w.__sSeen = [];
    w.__viewSeen = [];
    new MutationObserver(() => {
      const d = (el as HTMLElement).dataset;
      w.__sSeen.push(d.s ?? "");
      w.__viewSeen.push(`${d.s},${d.cx},${d.cy}`);
    }).observe(el, {
      attributes: true,
      attributeFilter: ["data-s", "data-cx", "data-cy"],
    });
  });
}
const seenViews = (page: Page) =>
  page.evaluate(
    () => (window as unknown as { __viewSeen: string[] }).__viewSeen,
  );
const seenS = (page: Page) =>
  page.evaluate(() => (window as unknown as { __sSeen: string[] }).__sSeen);

test("acceptance row 10: the fly", async ({ page }, info) => {
  test.skip(isPhone(info), "a row that sets the window's size");
  await page.setViewportSize({ width: 1440, height: 900 });
  await openMap(page);
  const first = (await viewText(page))[0];
  await field(page).fill("sydney inner");
  await recordS(page);
  await field(page).press("Enter");
  await page.waitForTimeout(SETTLED);
  const last = (await viewText(page))[0];
  const seen = (await seenS(page)).map(Number);
  const lo = Math.min(Number(first), Number(last));
  const hi = Math.max(Number(first), Number(last));
  expect(seen.some((s) => s > lo && s < hi)).toBe(true);
  expect(last).not.toBe(first);
});

test("acceptance row 10: the fly under reduced motion is a cut", async ({
  page,
}, info) => {
  test.skip(isPhone(info), "a row that sets the window's size");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 1440, height: 900 });
  await openMap(page);
  await field(page).fill("sydney inner");
  await recordS(page);
  await field(page).press("Enter");
  await page.waitForTimeout(SETTLED);
  const seen = await seenViews(page);
  const last = (await viewText(page)).join(",");
  expect(seen.length).toBeGreaterThan(0);
  expect(seen[0]).toBe(last);
});

test("review: after a result, the arrow keys keep moving the selection", async ({
  page,
}, info) => {
  test.skip(isPhone(info), "a row that sets the window's size");
  await page.setViewportSize({ width: 1440, height: 900 });
  await openMap(page);
  await field(page).fill("sydney inner");
  await field(page).press("Enter");
  await expect(regionName(page)).toBeFocused();
  await page.waitForTimeout(SETTLED);
  await mapRoot(page).focus();
  await page.keyboard.press("ArrowLeft");
  await expect(mapRoot(page)).toHaveAttribute("data-selected", "11702");
  await expect(mapRoot(page)).toBeFocused();
  const next =
    data.regions.regions[
      arrowTarget(data, regionIndexOf(topo, "11702"), "ArrowLeft")
    ].code;
  await page.keyboard.press("ArrowLeft");
  await expect(mapRoot(page)).toHaveAttribute("data-selected", next);
});
