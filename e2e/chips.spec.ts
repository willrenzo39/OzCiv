// Session 4.2f's acceptance rows 8 to 10, on the built site: the chip row's fades and arrows
// (ruling 7), the active chip kept in view (ruling 8), and a swipe from a gap between two chips
// scrolling the row (ruling 9). Touch rows run on the phone project; the row that sets the window's
// size runs on the desktop project.
import { expect, test, type Locator, type Page } from "@playwright/test";
import { parseHex } from "../src/lib/colour";
import { MAP } from "../src/lib/tokens";
import {
  expectColour,
  mapRoot,
  mapState,
  openMap,
  pixelAt,
  Pointer,
  settle,
} from "./map-helpers";

const row = (page: Page) => page.getByTestId("chips");
const leftArrow = (page: Page) => page.getByTestId("chips-left");
const rightArrow = (page: Page) => page.getByTestId("chips-right");
const chip = (page: Page, name: string) =>
  row(page).getByRole("radio", { name, exact: true });

const middle = (b: {
  x: number;
  y: number;
  width: number;
  height: number;
}) => ({
  x: b.x + b.width / 2,
  y: b.y + b.height / 2,
});

const scrollLeft = (page: Page) =>
  row(page).evaluate((el) => (el as HTMLElement).scrollLeft);

/** The row's computed mask, either spelling. */
const maskOf = (page: Page) =>
  row(page).evaluate((el) => {
    const st = getComputedStyle(el) as CSSStyleDeclaration & {
      webkitMaskImage?: string;
    };
    const m = st.maskImage || st.webkitMaskImage || "none";
    return m;
  });

/**
 * Whether a chip is whole and in view: inside the row's box, and between the arrows that are shown.
 */
async function inView(page: Page, target: Locator): Promise<boolean> {
  const c = (await target.boundingBox())!;
  const r = (await row(page).boundingBox())!;
  let left = r.x;
  let right = r.x + r.width;
  const la = await arrowBox(leftArrow(page));
  if (la) left = Math.max(left, la.x + la.width);
  const ra = await arrowBox(rightArrow(page));
  if (ra) right = Math.min(right, ra.x);
  return c.x >= left - 0.5 && c.x + c.width <= right + 0.5;
}

/**
 * An arrow's box, or null when it is not shown, read in one step. The row takes an arrow off the
 * page as it scrolls to that end, so "is it shown" and "where is it" asked one after the other can
 * straddle that, and the second then has no box.
 */
const arrowBox = (arrow: Locator) =>
  arrow.evaluateAll((els) => {
    const b = els[0]?.getBoundingClientRect();
    return b && b.width > 0 ? { x: b.x, width: b.width } : null;
  });

test.describe("phone project: touch", () => {
  test.skip(({ isMobile }) => !isMobile, "touch only");

  test("acceptance row 8: the fades and the arrows", async ({ page }) => {
    const pointer = new Pointer(page, true);
    await openMap(page);
    await expect(rightArrow(page)).toBeVisible();
    await expect(leftArrow(page)).toBeHidden();
    expect(await maskOf(page)).not.toBe("none");
    // Out of the tab order and hidden from assistive technology, checked while each is shown.
    await expect(rightArrow(page)).toHaveAttribute("tabindex", "-1");
    await expect(rightArrow(page)).toHaveAttribute("aria-hidden", "true");

    // The arrow takes its middle; 2 px left of its disc, level with the chips, is the map's sea.
    const box = (await rightArrow(page).boundingBox())!;
    const mid = middle(box);
    const atMiddle = await page.evaluate(
      ([x, y]) =>
        !!document.elementFromPoint(x, y)?.closest("[data-testid=chips-right]"),
      [mid.x, mid.y],
    );
    expect(atMiddle).toBe(true);
    const chipMid = middle((await chip(page, "Terrain").boundingBox())!);
    const sea = parseHex(MAP.sea);
    expectColour(
      await pixelAt(page, mid.x - 15 - 2, chipMid.y),
      [sea[0], sea[1], sea[2]],
      6,
    );

    // A tap on the right arrow scrolls by at least half the row's visible width.
    const visible = await row(page).evaluate(
      (el) => (el as HTMLElement).clientWidth,
    );
    const before = await scrollLeft(page);
    await pointer.click(mid.x, mid.y);
    await expect
      .poll(() => scrollLeft(page))
      .toBeGreaterThanOrEqual(before + visible / 2);
    await expect(leftArrow(page)).toBeVisible();

    // At the end: the left arrow, not the right.
    await row(page).evaluate((el) => {
      (el as HTMLElement).scrollLeft = (el as HTMLElement).scrollWidth;
    });
    await expect(rightArrow(page)).toBeHidden();
    await expect(leftArrow(page)).toBeVisible();

    await expect(leftArrow(page)).toHaveAttribute("tabindex", "-1");
    await expect(leftArrow(page)).toHaveAttribute("aria-hidden", "true");

    // Nine radios and no other button in the group.
    await expect(row(page).getByRole("radio")).toHaveCount(9);
    await expect(row(page).locator("button:not([role=radio])")).toHaveCount(0);
  });

  test("acceptance row 9: the active chip is in view", async ({ page }) => {
    const pointer = new Pointer(page, true);
    const map = await openMap(page, "?layer=badges");
    await expect.poll(() => inView(page, chip(page, "Badges"))).toBe(true);

    // The number keys.
    await openMap(page);
    await page.keyboard.press("9");
    await expect(map).toHaveAttribute("data-layer", "badges");
    await expect.poll(() => inView(page, chip(page, "Badges"))).toBe(true);
    await page.keyboard.press("1");
    await expect(map).toHaveAttribute("data-layer", "terrain");
    await expect.poll(() => inView(page, chip(page, "Terrain"))).toBe(true);

    // A tap on the chip the right fade cuts chooses it and brings it whole into view.
    await openMap(page);
    await expect(rightArrow(page)).toBeVisible();
    const arrow = (await rightArrow(page).boundingBox())!;
    const fadeStart = arrow.x + 3 - 4 - 24;
    const radios = await row(page).getByRole("radio").all();
    let cut: Locator | null = null;
    for (const r of radios) {
      const b = (await r.boundingBox())!;
      if (b.x < fadeStart && b.x + b.width > fadeStart) {
        cut = r;
        break;
      }
    }
    expect(cut, "a chip runs into the right fade").not.toBeNull();
    const b = (await cut!.boundingBox())!;
    const name = (await cut!.textContent())!.trim();
    await pointer.click((b.x + fadeStart) / 2, b.y + b.height / 2);
    await expect(cut!).toHaveAttribute("aria-checked", "true");
    await expect(map).not.toHaveAttribute("data-layer", "terrain");
    await expect.poll(() => inView(page, chip(page, name))).toBe(true);
  });

  test("acceptance row 10: a swipe from a gap scrolls the row", async ({
    page,
  }) => {
    const pointer = new Pointer(page, true);
    const map = await openMap(page);
    const second = (await chip(page, "Gold").boundingBox())!;
    const third = (await chip(page, "Food").boundingBox())!;
    const gap = {
      x: (second.x + second.width + third.x) / 2,
      y: second.y + second.height / 2,
    };
    const before = await mapState(page);
    await pointer.drag(gap, { x: gap.x - 120, y: gap.y });
    await settle(page);
    expect(await scrollLeft(page)).toBeGreaterThan(0);
    expect((await mapState(page)).cx).toBe(before.cx);

    await openMap(page);
    await pointer.click(gap.x, gap.y);
    await settle(page);
    // The row's, not the map's: no region selected. (Chromium's touch adjustment may hand a tap in
    // a 6 px gap to the nearer chip; that is the browser's, and the row does not check it.)
    await expect(map).toHaveAttribute("data-selected", "");
  });
});

test("acceptance row 8: no arrows and no mask when all nine chips fit", async ({
  page,
}, info) => {
  test.skip(info.project.name !== "desktop", "sets the window's size itself");
  await page.setViewportSize({ width: 1024, height: 768 });
  await openMap(page);
  await expect(row(page)).toBeVisible();
  await expect(leftArrow(page)).toBeHidden();
  await expect(rightArrow(page)).toBeHidden();
  expect(await maskOf(page)).toBe("none");
  expect(await mapRoot(page).isVisible()).toBe(true);
});

/** The row's computed `pointer-events`. */
const pointerEventsOf = (page: Page) =>
  row(page).evaluate((el) => getComputedStyle(el).pointerEvents);

// Session 4.2g: while the row can scroll it takes the pointer itself (rulings 1 to 3). Chromium
// scrolls the row either way, so these check the cause and that nothing else moved (ruling 5).
test.describe("4.2g, phone project: touch", () => {
  test.skip(({ isMobile }) => !isMobile, "touch only");

  test("4.2g acceptance row 1: the scrolling row takes the pointer", async ({
    page,
  }) => {
    await openMap(page);
    const size = await row(page).evaluate((el) => ({
      scroll: (el as HTMLElement).scrollWidth,
      client: (el as HTMLElement).clientWidth,
    }));
    expect(size.scroll).toBeGreaterThan(size.client);
    expect(await pointerEventsOf(page)).toBe("auto");
  });

  test("4.2g acceptance row 3: swipes go where they should", async ({
    page,
  }) => {
    const pointer = new Pointer(page, true);

    // From a chip, and from between two chips: the row scrolls, the map stays.
    await openMap(page);
    const second = (await chip(page, "Gold").boundingBox())!;
    const third = (await chip(page, "Food").boundingBox())!;
    const y = second.y + second.height / 2;
    const starts = [
      { x: second.x + second.width / 2, y },
      { x: (second.x + second.width + third.x) / 2, y },
    ];
    for (const from of starts) {
      await openMap(page);
      const before = await mapState(page);
      await pointer.drag(from, { x: from.x - 120, y: from.y });
      await settle(page);
      expect(await scrollLeft(page)).toBeGreaterThan(0);
      expect((await mapState(page)).cx).toBe(before.cx);
    }

    // A drag of 80 px to the left from just below the row's box: the map pans by 80 ÷ s, the row
    // stays. The ticket says 2 px below; there Chromium's touch adjustment hands the touch to the
    // chips (up to 4 px below the box, with or without 4.2g's change), so the drag starts 12 px
    // below, clear of it.
    await openMap(page);
    // 6.3a-6: the intro line lies where this drag starts; it is put away first (the press stays).
    await page.getByRole("button", { name: "Close introduction" }).click();
    await expect(page.getByTestId("intro")).toHaveCount(0);
    const box = (await row(page).boundingBox())!;
    const from = { x: box.x + box.width / 2 + 40, y: box.y + box.height + 12 };
    const before = await mapState(page);
    await pointer.drag(from, { x: from.x - 80, y: from.y });
    await settle(page);
    expect((await mapState(page)).cx - before.cx).toBeCloseTo(80 / before.s, 1);
    expect(await scrollLeft(page)).toBe(0);
  });
});

test("4.2g acceptance row 2: a row that fits does not take the pointer", async ({
  page,
}, info) => {
  test.skip(info.project.name !== "desktop", "sets the window's size itself");
  await page.setViewportSize({ width: 1024, height: 768 });
  await openMap(page);
  await expect(row(page)).toBeVisible();
  expect(await pointerEventsOf(page)).toBe("none");
  // 20 px right of the last chip, level with its middle, is the map's.
  const last = (await row(page).getByRole("radio").last().boundingBox())!;
  const beside = await page.evaluate(
    ([x, y]) => !!document.elementFromPoint(x, y)?.closest("[data-testid=map]"),
    [last.x + last.width + 20, last.y + last.height / 2],
  );
  expect(beside).toBe(true);

  // The setting follows the row's size when the window changes.
  await page.setViewportSize({ width: 700, height: 700 });
  await expect.poll(() => pointerEventsOf(page)).toBe("auto");
  await page.setViewportSize({ width: 1024, height: 768 });
  await expect.poll(() => pointerEventsOf(page)).toBe("none");
});
