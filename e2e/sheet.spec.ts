// Session 5.1c's acceptance rows 1 to 11, on the built site: the panel on a phone (PHASES §7).
// Rows 1 to 10 run on the phone project (Pixel 7, touch); row 11 sets the window's size, so it runs
// on the desktop project (shared ruling 13). Touch rows start at least 12 px from any control they
// are not aimed at, and drag slowly (40 moves, 30 ms apart; the 5.1c ticket's note on Chromium's
// lost tap after a fast drag).
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import {
  expect,
  test,
  type CDPSession,
  type Locator,
  type Page,
} from "@playwright/test";
import { hexCentre } from "../src/lib/hex";
import { regionIndexOf } from "../src/lib/topology";
import { mapToScreen, regionView, territoryBox } from "../src/lib/view";
import {
  bandsOf,
  data,
  hexOnPage,
  hexUnder,
  isPhone,
  mapRoot,
  mapState,
  openMap,
  topo,
  viewport,
  viewText,
} from "./map-helpers";
import { readPng } from "./png";

type Point = { x: number; y: number };
type Box = { x: number; y: number; width: number; height: number };

const sheet = (page: Page) => page.getByTestId("panel");
const body = (page: Page) => page.getByTestId("panel-body");
const grabber = (page: Page) =>
  page.getByRole("button", { name: "Resize panel", exact: true });
const closeButton = (page: Page) =>
  page.getByRole("button", { name: "Close panel", exact: true });

/** Past the sheet's 240 ms move, the settle after it and any pan of shared ruling 4. */
const SETTLED = 700;

/** One finger (or two), through Chromium's own touch input. */
class Finger {
  private cdp: CDPSession | null = null;
  constructor(private page: Page) {}

  private async send(
    type: "touchStart" | "touchMove" | "touchEnd",
    points: Point[],
  ) {
    if (!this.cdp)
      this.cdp = await this.page.context().newCDPSession(this.page);
    await this.cdp.send("Input.dispatchTouchEvent", {
      type,
      touchPoints: points.map((p, i) => ({ x: p.x, y: p.y, id: i })),
    });
  }

  async tap(p: Point) {
    await this.send("touchStart", [p]);
    await this.send("touchEnd", []);
  }

  /**
   * A slow one-finger drag: 40 moves, 30 ms apart. `during` runs after each move, with the finger
   * still down.
   */
  async drag(from: Point, to: Point, during?: () => Promise<void>) {
    const steps = 40;
    await this.send("touchStart", [from]);
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      await this.send("touchMove", [
        { x: from.x + (to.x - from.x) * t, y: from.y + (to.y - from.y) * t },
      ]);
      await this.page.waitForTimeout(30);
      if (during) await during();
    }
    await this.send("touchEnd", []);
  }

  /** Two fingers about `mid`, their distance going from `d0` to `d1`. */
  async pinch(mid: Point, d0: number, d1: number) {
    const at = (d: number) => [
      { x: mid.x - d / 2, y: mid.y },
      { x: mid.x + d / 2, y: mid.y },
    ];
    await this.send("touchStart", at(d0));
    for (let i = 1; i <= 20; i++) {
      await this.send("touchMove", at(d0 + ((d1 - d0) * i) / 20));
      await this.page.waitForTimeout(30);
    }
    await this.send("touchEnd", []);
  }
}

async function boxOf(locator: Locator): Promise<Box> {
  const box = await locator.boundingBox();
  if (!box) throw new Error("no box");
  return box;
}

const middle = (b: Box): Point => ({
  x: b.x + b.width / 2,
  y: b.y + b.height / 2,
});

function meets(a: Box, b: Box): boolean {
  return (
    a.x < b.x + b.width &&
    b.x < a.x + a.width &&
    a.y < b.y + b.height &&
    b.y < a.y + a.height
  );
}

function inside(inner: Box, outer: Box, slack = 0.5): boolean {
  return (
    inner.x >= outer.x - slack &&
    inner.y >= outer.y - slack &&
    inner.x + inner.width <= outer.x + outer.width + slack &&
    inner.y + inner.height <= outer.y + outer.height + slack
  );
}

/** The height of the app's own box (the `h-dvh` box of src/app/page.tsx). */
async function appHeight(page: Page): Promise<number> {
  return (await boxOf(page.getByTestId("app"))).height;
}

/** The middle of the map area, in page pixels, from the map element's box and `data-bands`. */
async function areaMiddle(page: Page): Promise<Point> {
  const vp = await viewport(page);
  return {
    x: vp.x + (vp.width - vp.bands.right) / 2,
    y: vp.y + vp.bands.top + (vp.height - vp.bands.top - vp.bands.bottom) / 2,
  };
}

/**
 * Land hexes whose centres lie in a page-pixel box, nearest `aim` first, each checked to be the hex
 * the map finds under its centre.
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

/** A point over sea (no land or inset hex) inside the map area, kept 20 px from its edges. */
async function seaInArea(page: Page): Promise<Point> {
  const vp = await viewport(page);
  const { top, right, bottom } = vp.bands;
  for (let y = vp.y + top + 20; y < vp.y + vp.height - bottom - 20; y += 10)
    for (let x = vp.x + 20; x < vp.x + vp.width - right - 20; x += 10) {
      const id = await hexUnder(page, x, y);
      if (id < 0 || data.hexes.region[id] < 0) return { x, y };
    }
  throw new Error("no sea in the map area");
}

async function sheetIs(page: Page, height: "peek" | "half" | "full") {
  await expect(sheet(page)).toHaveAttribute("data-sheet", height);
  await page.waitForTimeout(SETTLED);
}

async function tapGrabber(page: Page, finger: Finger) {
  await finger.tap(middle(await boxOf(grabber(page))));
}

test.describe("on a phone", () => {
  test.beforeEach(({}, info) => {
    test.skip(!isPhone(info), "touch rows run on the phone project");
  });

  test("acceptance row 1: a tap raises the sheet at half", async ({ page }) => {
    const map = await openMap(page, "?v=63.00,136.83,30.00");
    const sydney = await hexOnPage(page, 11169);
    await new Finger(page).tap(sydney);
    await expect(map).toHaveAttribute("data-selected", "11703");
    await sheetIs(page, "half");
    const box = await boxOf(sheet(page));
    expect(
      Math.abs(box.height - 0.52 * (await appHeight(page))),
    ).toBeLessThanOrEqual(1);
    await expect(
      sheet(page).getByRole("heading", { level: 2, name: "Sydney Inner City" }),
    ).toBeVisible();
    await expect(sheet(page)).toContainText("Finance District");
  });

  test("acceptance row 2: three heights by tapping the grabber", async ({
    page,
  }) => {
    await openMap(page, "?r=11703");
    const finger = new Finger(page);
    const h = await appHeight(page);
    await sheetIs(page, "half");

    await tapGrabber(page, finger);
    await sheetIs(page, "full");
    const full = await boxOf(sheet(page));
    expect(Math.abs(full.height - 0.92 * h)).toBeLessThanOrEqual(1);
    const mid = middle(await boxOf(grabber(page)));
    const onTop = await page.evaluate(({ x, y }) => {
      const el = document.elementFromPoint(x, y);
      return el?.closest("button")?.getAttribute("aria-label") ?? "";
    }, mid);
    expect(onTop).toBe("Resize panel");

    await tapGrabber(page, finger);
    await sheetIs(page, "peek");
    const peek = await boxOf(sheet(page));
    expect(Math.abs(peek.height - 184)).toBeLessThanOrEqual(1);
    const name = sheet(page).getByRole("heading", { level: 2 });
    expect(inside(await boxOf(name), peek)).toBe(true);
    const badge = sheet(page).getByText("Finance District", { exact: true });
    expect(inside(await boxOf(badge), peek)).toBe(true);

    await tapGrabber(page, finger);
    await sheetIs(page, "half");
  });

  test("acceptance row 3: the grabber drags", async ({ page }) => {
    await openMap(page, "?r=11703");
    const finger = new Finger(page);
    await sheetIs(page, "half");
    const cx0 = (await viewText(page))[1];
    const cxNow = async () => {
      expect((await viewText(page))[1]).toBe(cx0);
      expect(await page.evaluate(() => window.scrollY)).toBe(0);
    };

    let g = middle(await boxOf(grabber(page)));
    await finger.drag(g, { x: g.x, y: g.y - 300 }, cxNow);
    await sheetIs(page, "full");
    await cxNow();

    g = middle(await boxOf(grabber(page)));
    await finger.drag(g, { x: g.x, y: g.y + 60 }, cxNow);
    await sheetIs(page, "full");

    // Back to half: full, then peek, then half.
    await tapGrabber(page, finger);
    await sheetIs(page, "peek");
    await tapGrabber(page, finger);
    await sheetIs(page, "half");

    const half = await boxOf(sheet(page));
    g = middle(await boxOf(grabber(page)));
    // Down to 30 px above the peek's height.
    await finger.drag(g, { x: g.x, y: g.y + (half.height - 184 - 30) }, cxNow);
    await sheetIs(page, "peek");
  });

  test("acceptance row 4: the body scrolls and takes the pointer", async ({
    page,
  }) => {
    const map = await openMap(page, "?r=11703");
    const finger = new Finger(page);
    await sheetIs(page, "half");
    const badge = sheet(page).getByText("Finance District", { exact: true });

    for (const height of ["half", "full"] as const) {
      if (height === "full") {
        await tapGrabber(page, finger);
        await sheetIs(page, "full");
      }
      const style = await body(page).evaluate((el) => {
        const cs = getComputedStyle(el);
        return {
          overflowY: cs.overflowY,
          touchAction: cs.touchAction,
          pointerEvents: cs.pointerEvents,
        };
      });
      expect(style.overflowY).toBe("auto");
      expect(style.touchAction).toBe("pan-y");
      expect(style.pointerEvents).not.toBe("none");
      await body(page).evaluate((el) => (el.scrollTop = 0));
      const cx0 = (await viewText(page))[1];
      const from = middle(await boxOf(badge));
      await finger.drag(from, { x: from.x, y: from.y - 120 });
      await expect
        .poll(() => body(page).evaluate((el) => el.scrollTop))
        .toBeGreaterThan(0);
      expect((await viewText(page))[1]).toBe(cx0);
      await expect(sheet(page)).toHaveAttribute("data-sheet", height);
    }

    await tapGrabber(page, finger);
    await sheetIs(page, "peek");
    expect(await body(page).evaluate((el) => el.scrollTop)).toBe(0);
    const from = middle(await boxOf(badge));
    await finger.drag(from, { x: from.x, y: from.y - 60 });
    await page.waitForTimeout(300);
    expect(await body(page).evaluate((el) => el.scrollTop)).toBe(0);
    await expect(map).toHaveAttribute("data-selected", "11703");
  });

  test("acceptance row 5: it closes by touch", async ({ page }) => {
    const map = await openMap(page, "?r=11703");
    const finger = new Finger(page);
    // At each height: the button's box, then a tap on it closes the sheet.
    for (const [height, taps] of [
      ["half", 0],
      ["full", 1],
      ["peek", 2],
    ] as const) {
      if (taps > 0) await openMap(page, "?r=11703");
      await sheetIs(page, "half");
      // The grabber moves with the sheet, so each tap waits for the last to settle.
      for (const next of (["full", "peek"] as const).slice(0, taps)) {
        await tapGrabber(page, finger);
        await sheetIs(page, next);
      }
      await expect(sheet(page)).toHaveAttribute("data-sheet", height);
      const b = await boxOf(closeButton(page));
      expect([Math.round(b.width), Math.round(b.height)]).toEqual([36, 36]);
      expect(inside(b, await boxOf(sheet(page)))).toBe(true);
      await finger.tap(middle(b));
      await expect(sheet(page)).toHaveCount(0);
      await expect(map).toHaveAttribute("data-selected", "");
    }

    await openMap(page, "?r=11703");
    await sheetIs(page, "half");
    await finger.tap(await seaInArea(page));
    await expect(sheet(page)).toHaveCount(0);
    await expect(map).toHaveAttribute("data-selected", "");
  });

  test("acceptance row 6: the map is live above the sheet", async ({
    page,
  }) => {
    const map = await openMap(page, "?r=11703");
    const finger = new Finger(page);
    await sheetIs(page, "half");

    const mid = await areaMiddle(page);
    const cx0 = (await viewText(page))[1];
    await finger.drag(mid, { x: mid.x - 80, y: mid.y });
    await page.waitForTimeout(SETTLED);
    expect((await viewText(page))[1]).not.toBe(cx0);

    const s0 = (await viewText(page))[0];
    await finger.pinch(await areaMiddle(page), 60, 140);
    await page.waitForTimeout(SETTLED);
    expect((await viewText(page))[0]).not.toBe(s0);

    const vp = await viewport(page);
    const m = await areaMiddle(page);
    const [other] = await landIn(
      page,
      {
        x0: vp.x + 30,
        x1: vp.x + vp.width - 30,
        y0: vp.y + vp.bands.top + 30,
        y1: vp.y + vp.height - vp.bands.bottom - 30,
      },
      m,
      [regionIndexOf(topo, "11703")],
    );
    expect(other, "another region's hex in the map area").toBeTruthy();
    await finger.tap(other.p);
    await expect(sheet(page)).toHaveAttribute(
      "data-region",
      data.regions.regions[other.region].code,
    );
    await expect(map).toHaveAttribute(
      "data-selected",
      data.regions.regions[other.region].code,
    );
    await expect(sheet(page)).toHaveAttribute("data-sheet", "half");
  });

  test("acceptance row 7: the bands, and the tile in view", async ({
    page,
  }) => {
    const map = await openMap(page, "?v=63.00,136.83,30.00");
    const finger = new Finger(page);
    await expect(map).toHaveAttribute("data-bands", "96,0,52");
    const vp = await viewport(page);
    const h = await appHeight(page);
    const s0 = (await viewText(page))[0];

    // A tile under where the half-height sheet will be, clear of the pill at the foot.
    const [under] = await landIn(
      page,
      {
        x0: vp.x + 30,
        x1: vp.x + vp.width - 30,
        y0: vp.y + h * 0.48 + 40,
        y1: vp.y + vp.height - 100,
      },
      { x: vp.x + vp.width / 2, y: vp.y + h * 0.75 },
    );
    expect(under, "a land hex under where the sheet will be").toBeTruthy();
    await finger.tap(under.p);
    await sheetIs(page, "half");
    const half = await boxOf(sheet(page));
    await expect(map).toHaveAttribute(
      "data-bands",
      `96,0,${Math.round(half.height) + 52}`,
    );
    const centre = await hexOnPage(page, under.id);
    const mid = await areaMiddle(page);
    expect(Math.abs(centre.x - mid.x)).toBeLessThanOrEqual(1);
    expect(Math.abs(centre.y - mid.y)).toBeLessThanOrEqual(1);
    expect((await viewText(page))[0]).toBe(s0);
    await expect(sheet(page)).toBeVisible();
    await expect(sheet(page).locator('[aria-expanded="true"]')).toHaveCount(0);

    // A tap on a tile high in the map area moves nothing.
    const [high] = await landIn(
      page,
      {
        x0: mid.x - 120,
        x1: mid.x + 120,
        y0: vp.y + 96 + 40,
        y1: mid.y + 20,
      },
      { x: mid.x - 40, y: mid.y - 20 },
      [under.region],
    );
    expect(high, "a land hex high in the map area").toBeTruthy();
    const [, cx, cy] = await viewText(page);
    await finger.tap(high.p);
    await expect(map).toHaveAttribute(
      "data-selected",
      data.regions.regions[high.region].code,
    );
    await page.waitForTimeout(SETTLED);
    const [, cx2, cy2] = await viewText(page);
    expect([cx2, cy2]).toEqual([cx, cy]);

    await tapGrabber(page, finger);
    await sheetIs(page, "full");
    await expect(map).toHaveAttribute(
      "data-bands",
      `96,0,${Math.round(half.height) + 52}`,
    );
    await tapGrabber(page, finger);
    await sheetIs(page, "peek");
    await expect(map).toHaveAttribute("data-bands", "96,0,236");
  });

  test("acceptance row 8: the pill and the legend card", async ({ page }) => {
    await openMap(page, "?r=11703");
    const finger = new Finger(page);
    const pill = page.getByTestId("pill");
    const legend = page.locator("#legend");
    await sheetIs(page, "half");

    const clear = async () => {
      const p = await boxOf(pill);
      const s = await boxOf(sheet(page));
      expect(p.y + p.height).toBeLessThanOrEqual(s.y + 0.5);
      expect(meets(p, s)).toBe(false);
    };
    await clear();
    await tapGrabber(page, finger);
    await sheetIs(page, "full");
    await expect(pill).toBeHidden();
    await tapGrabber(page, finger);
    await sheetIs(page, "peek");
    await clear();
    await tapGrabber(page, finger);
    await sheetIs(page, "half");

    await finger.tap(
      middle(await boxOf(page.getByRole("button", { name: "Legend" }))),
    );
    await expect(legend).toBeVisible();
    await sheetIs(page, "peek");
    await clear();
    expect(meets(await boxOf(legend), await boxOf(sheet(page)))).toBe(false);

    await tapGrabber(page, finger);
    await sheetIs(page, "half");
    await expect(legend).toBeHidden();
  });

  test("acceptance row 9: a cold open", async ({ page }) => {
    await openMap(page, "?r=11703");
    await expect(sheet(page)).toHaveAttribute("data-sheet", "half");
    const vp = await viewport(page);
    expect(vp.bands.bottom).toBe(
      Math.round(0.52 * (await appHeight(page))) + 52,
    );
    const want = regionView(
      vp,
      territoryBox(data, topo, regionIndexOf(topo, "11703")),
    );
    const [s, cx, cy] = (await viewText(page)).map(Number);
    expect(Math.abs(s - want.s)).toBeLessThanOrEqual(0.011);
    expect(Math.abs(cx - want.cx)).toBeLessThanOrEqual(0.011);
    expect(Math.abs(cy - want.cy)).toBeLessThanOrEqual(0.011);
  });

  test("ruling 4: the grabber's keys", async ({ page }) => {
    await openMap(page, "?r=11703");
    await sheetIs(page, "half");
    await grabber(page).focus();
    await page.keyboard.press("ArrowUp");
    await sheetIs(page, "full");
    await page.keyboard.press("ArrowUp"); // the top step: nothing
    await page.waitForTimeout(300);
    await expect(sheet(page)).toHaveAttribute("data-sheet", "full");
    await page.keyboard.press("ArrowDown");
    await sheetIs(page, "half");
    await page.keyboard.press("ArrowDown");
    await sheetIs(page, "peek");
    await page.keyboard.press("ArrowDown"); // the bottom step: nothing
    await page.waitForTimeout(300);
    await expect(sheet(page)).toHaveAttribute("data-sheet", "peek");
    await page.keyboard.press("Enter");
    await sheetIs(page, "half");
    await page.keyboard.press(" ");
    await sheetIs(page, "full");
    const g = await boxOf(grabber(page));
    expect(Math.round(g.height)).toBe(36);
    expect(
      await grabber(page).evaluate((el) => getComputedStyle(el).touchAction),
    ).toBe("none");
  });

  test("ruling 5: a drag on the sheet's head moves nothing", async ({
    page,
  }) => {
    await openMap(page, "?r=11703");
    const finger = new Finger(page);
    await sheetIs(page, "half");
    const head = sheet(page).getByRole("heading", { level: 2 });
    expect(
      await head.evaluate(
        (el) => getComputedStyle(el.parentElement!).touchAction,
      ),
    ).toBe("none");
    const before = await viewText(page);
    const sheetBox = await boxOf(sheet(page));
    const from = middle(await boxOf(head));
    from.x -= 60; // clear of the Close button
    await finger.drag(from, { x: from.x + 40, y: from.y - 120 });
    await page.waitForTimeout(SETTLED);
    expect(await viewText(page)).toEqual(before);
    expect(await boxOf(sheet(page))).toEqual(sheetBox);
    await expect(sheet(page)).toHaveAttribute("data-sheet", "half");
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
  });

  test("acceptance row 10: the four pictures are in reports/panel/", () => {
    const dir = join(__dirname, "..", "reports", "panel");
    for (const [name, width, height] of [
      ["390x844-sydney-peek.png", 390, 844],
      ["390x844-sydney-half.png", 390, 844],
      ["390x844-sydney-full-money.png", 390, 844],
      ["888x378-sydney.png", 888, 378],
    ] as const) {
      const path = join(dir, name);
      expect(existsSync(path), path).toBe(true);
      const png = readPng(readFileSync(path));
      expect([png.width, png.height]).toEqual([width, height]);
    }
  });
});

test("acceptance row 11: a sideways window", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop", "sets the window's size itself");
  await page.setViewportSize({ width: 888, height: 378 });
  const map = await openMap(page, "?r=11703");
  const panel = sheet(page);
  await expect(panel).toBeVisible();
  await expect(panel).toHaveAttribute("data-sheet", "");
  await expect(grabber(page)).toHaveCount(0);
  await page.waitForTimeout(SETTLED);
  const p = await boxOf(panel);
  expect(Math.round(p.width)).toBe(344);
  expect(Math.round(p.y)).toBe(48);
  expect(Math.round(p.y + p.height)).toBe(378);
  expect(Math.round(p.x + p.width)).toBe(888);
  await expect(map).toHaveAttribute("data-bands", "96,344,52");
  for (const control of [page.getByTestId("chips"), page.getByTestId("pill")])
    expect(meets(await boxOf(control), p)).toBe(false);
  const close0 = await boxOf(closeButton(page));
  await body(page).evaluate((el) => (el.scrollTop = el.scrollHeight));
  await expect
    .poll(() =>
      body(page).evaluate(
        (el) => el.scrollTop + el.clientHeight >= el.scrollHeight - 1,
      ),
    )
    .toBe(true);
  expect(await body(page).evaluate((el) => el.scrollTop)).toBeGreaterThan(0);
  expect(await boxOf(closeButton(page))).toEqual(close0);

  await page.setViewportSize({ width: 412, height: 915 });
  await expect(panel).toHaveAttribute("data-sheet", "half");
  await page.setViewportSize({ width: 888, height: 378 });
  await expect(panel).toHaveAttribute("data-sheet", "");
  await expect(map).toHaveAttribute("data-bands", "96,344,52");
  await page.waitForTimeout(SETTLED);
  const back = await boxOf(panel);
  expect(Math.round(back.width)).toBe(344);
  expect(Math.round(back.x + back.width)).toBe(888);
  expect(Math.round(back.y)).toBe(48);
  expect(Math.round(back.y + back.height)).toBe(378);
  await page.keyboard.press("Escape");
  await expect(map).toHaveAttribute("data-bands", "96,0,52");

  await page.setViewportSize({ width: 600, height: 378 });
  await openMap(page, "?r=11703");
  await expect(panel).toHaveAttribute("data-sheet", "half");
  expect(await bandsOf(page)).toEqual({
    top: 96,
    right: 0,
    bottom: Math.round(0.52 * 378) + 52,
  });
  await expect(mapRoot(page)).toBeVisible();
});
