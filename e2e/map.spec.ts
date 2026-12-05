// Session 4.2b's acceptance rows 1 to 6, on the built site, on the desktop and phone projects.
import { expect, test } from "@playwright/test";
import {
  CELL_BOX,
  nationalView,
  regionView,
  screenToMap,
  territoryBox,
} from "../src/lib/view";
import { regionIndexOf } from "../src/lib/topology";
import { MOTION } from "../src/lib/tokens";
import {
  data,
  expectColour,
  hexOnPage,
  hexUnder,
  isPhone,
  mapState,
  openMap,
  pixelAt,
  Pointer,
  settle,
  topo,
  viewport,
  viewText,
} from "./map-helpers";

const two = (n: number) => n.toFixed(2);

test("acceptance row 1: the map loads at the national view, on the terrain layer", async ({
  page,
}) => {
  const map = await openMap(page);
  await expect(map).toHaveAttribute("data-layer", "terrain");
  await expect(map).toHaveAttribute("data-selected", "");
  const v = nationalView(await viewport(page));
  expect(await viewText(page)).toEqual([two(v.s), two(v.cx), two(v.cy)]);
});

// From session 4.2c every check that reads a pixel adds `names=0`, so no name or marker sits on it.
test.describe("acceptance row 2: the right colours in the right places", () => {
  const middle = async (page: import("@playwright/test").Page) => {
    const vp = await viewport(page);
    return pixelAt(page, vp.x + vp.width / 2, vp.y + vp.height / 2);
  };

  test("the centre of hex 2469 is desert, rgb(205, 89, 51)", async ({
    page,
  }) => {
    await openMap(page, "?v=16.00,76.21,30.0&names=0");
    expectColour(await middle(page), [205, 89, 51]);
  });

  test("halfway between two sea positions is sea", async ({ page }) => {
    await openMap(page, "?v=30.50,155.88,30.0&names=0");
    expectColour(await middle(page), [0x0f, 0x3d, 0x4a]);
  });

  test("the centre of hex 11169 is its settlement core over its fill, rgb(245, 237, 201)", async ({
    page,
  }) => {
    await openMap(page, "?v=63.00,136.83,62.0&names=0");
    expectColour(await middle(page), [245, 237, 201]);
  });
});

test("acceptance row 3: panning and its limit", async ({ page }, info) => {
  await openMap(page, "?v=16.00,76.21,30.00");
  const pointer = new Pointer(page, isPhone(info));
  const vp = await viewport(page);
  const mid = { x: vp.x + vp.width / 2, y: vp.y + vp.height / 2 };
  const before = await mapState(page);
  await pointer.drag(
    { x: mid.x + 100, y: mid.y },
    { x: mid.x - 100, y: mid.y },
  );
  await settle(page);
  const after = await mapState(page);
  expect(two(after.cx - before.cx)).toBe("6.67");
  expect(two(after.cy)).toBe(two(before.cy));

  // Dragging on, far past the grid: the middle stays inside the box round every cell's centre.
  for (let i = 0; i < 24; i++)
    await pointer.drag(
      { x: mid.x + 100, y: mid.y + 100 },
      { x: mid.x - 100, y: mid.y - 100 },
      5,
    );
  await settle(page);
  // 5.1b (§7, shared ruling 3): it is the map point at the middle of the map area that the limit
  // holds; with no bands that is the middle of the map element.
  // Worked out from the two-decimal attributes, so within 0.01 of the edge.
  const far = await areaMiddlePoint(page);
  expect(Math.abs(far.x - CELL_BOX.maxX)).toBeLessThanOrEqual(0.011);
  expect(Math.abs(far.y - CELL_BOX.maxY)).toBeLessThanOrEqual(0.011);
});

/** The map point at the middle of the map area (5.1b: the map element less `data-bands`). */
async function areaMiddlePoint(page: import("@playwright/test").Page) {
  const vp = await viewport(page);
  const st = await mapState(page);
  const { top, right, bottom } = vp.bands;
  return screenToMap(
    st,
    vp,
    (vp.width - right) / 2,
    top + (vp.height - top - bottom) / 2,
  );
}

test.describe("acceptance row 4: zooming and its limits", () => {
  test("a wheel turn over a hex leaves that hex under the pointer", async ({
    page,
  }) => {
    await openMap(page, "?v=16.00,76.21,30.00");
    const vp = await viewport(page);
    const at = { x: vp.x + vp.width * 0.3, y: vp.y + vp.height * 0.35 };
    const hex = await hexUnder(page, at.x, at.y);
    expect(hex).toBeGreaterThanOrEqual(0);
    const before = await mapState(page);
    await page.mouse.move(at.x, at.y);
    await page.mouse.wheel(0, -200);
    await settle(page);
    const after = await mapState(page);
    expect(after.s).toBeGreaterThan(before.s);
    expect(await hexUnder(page, at.x, at.y)).toBe(hex);
    // And the hex's centre is still where it was, give or take the attributes' rounding.
    const c0 = await hexOnPage(page, hex);
    expect(Math.hypot(c0.x - at.x, c0.y - at.y)).toBeLessThan(after.s);
  });

  test("two fingers zoom about the point between them", async ({
    page,
  }, info) => {
    test.skip(!isPhone(info), "touch only");
    await openMap(page, "?v=16.00,76.21,30.00");
    const vp = await viewport(page);
    const mid = { x: vp.x + vp.width * 0.45, y: vp.y + vp.height * 0.4 };
    const hex = await hexUnder(page, mid.x, mid.y);
    await new Pointer(page, true).pinch(mid, 80, 160);
    await settle(page);
    const after = await mapState(page);
    expect(after.s).toBeGreaterThan(50);
    expect(await hexUnder(page, mid.x, mid.y)).toBe(hex);
  });

  test("s stays between the national view's and 90", async ({ page }) => {
    await openMap(page);
    const vp = await viewport(page);
    const national = nationalView(vp);
    await page.mouse.move(vp.x + vp.width / 2, vp.y + vp.height / 2);
    // Enough turns to pass both limits from any window (under 4.2d's rail the phone's map was
    // 240 px wide, and its national s about 1.5).
    for (let i = 0; i < 20; i++) await page.mouse.wheel(0, -400);
    await settle(page);
    expect((await viewText(page))[0]).toBe("90.00");
    for (let i = 0; i < 20; i++) await page.mouse.wheel(0, 400);
    await settle(page);
    expect((await viewText(page))[0]).toBe(two(national.s));
  });

  test("data-tier is national under 14, state from 14 and city from 44", async ({
    page,
  }) => {
    for (const [s, tier] of [
      ["13.99", "national"],
      ["14.00", "state"],
      ["43.99", "state"],
      ["44.00", "city"],
      ["90.00", "city"],
    ]) {
      const map = await openMap(page, `?v=16.00,76.21,${s}`);
      await expect(map).toHaveAttribute("data-tier", tier);
    }
  });
});

test("acceptance row 5: selecting", async ({ page }, info) => {
  const map = await openMap(page, "?v=63.00,136.83,62.0");
  const pointer = new Pointer(page, isPhone(info));
  const historyLength = await page.evaluate(() => history.length);

  const sydney = await hexOnPage(page, 11169);
  await pointer.click(sydney.x, sydney.y);
  await expect(map).toHaveAttribute("data-selected", "11703");
  // PHASES 5.2c, ruling 9: the selected region is in the path.
  await expect
    .poll(() => new URL(page.url()).pathname)
    .toBe("/r/sydney-inner-city");
  expect(await page.evaluate(() => history.length)).toBe(historyLength);

  // A click on open sea clears it: find a point of the map element with no land or inset hex.
  // 5.1b: inside the map area, as the panel now covers the right 404 px on the desktop.
  // 5.1c: and between the top and foot bands, as the sheet now covers the foot on the phone.
  const vp = await viewport(page);
  const areaWidth = vp.width - vp.bands.right;
  const areaHeight = vp.height - vp.bands.top - vp.bands.bottom;
  let sea: { x: number; y: number } | null = null;
  for (let fy = 0.1; fy < 0.95 && !sea; fy += 0.05) {
    for (let fx = 0.05; fx < 0.95 && !sea; fx += 0.05) {
      const p = {
        x: vp.x + areaWidth * fx,
        y: vp.y + vp.bands.top + areaHeight * fy,
      };
      const id = await hexUnder(page, p.x, p.y);
      if (id < 0 || data.hexes.region[id] < 0) sea = p;
    }
  }
  expect(sea).not.toBeNull();
  await pointer.click(sea!.x, sea!.y);
  await expect(map).toHaveAttribute("data-selected", "");
  await expect.poll(() => new URL(page.url()).pathname).toBe("/");

  // Esc clears it too.
  await page.waitForTimeout(350); // not a double click
  // 5.1c, ruling 9: the first selection may have panned the map; Sydney's point is read again
  // once the map has settled.
  await settle(page);
  const sydney2 = await hexOnPage(page, 11169);
  await pointer.click(sydney2.x, sydney2.y);
  await expect(map).toHaveAttribute("data-selected", "11703");
  await page.keyboard.press("Escape");
  await expect(map).toHaveAttribute("data-selected", "");
  await expect.poll(() => new URL(page.url()).pathname).toBe("/");

  // A drag does not select.
  await settle(page);
  const sydney3 = await hexOnPage(page, 11169);
  await pointer.drag(
    { x: sydney3.x, y: sydney3.y },
    { x: sydney3.x + 40, y: sydney3.y + 30 },
  );
  await settle(page);
  await expect(map).toHaveAttribute("data-selected", "");
  expect(await page.evaluate(() => history.length)).toBe(historyLength);
});

test("acceptance row 5: opening /?r=11703 cold gives the region view with 11703 selected", async ({
  page,
}) => {
  const map = await openMap(page, "?r=11703");
  await expect(map).toHaveAttribute("data-selected", "11703");
  const v = regionView(
    await viewport(page),
    territoryBox(data, topo, regionIndexOf(topo, "11703")),
  );
  expect(await viewText(page)).toEqual([two(v.s), two(v.cx), two(v.cy)]);
});

test("acceptance row 6: the view in the URL", async ({ page }, info) => {
  // Test-side instrument: count the rewrites that change the URL (Next.js calls replaceState once
  // more after each, with the same URL), and for each one how long the pointer had been still, and
  // keep when each move of a pressed pointer came. On a busy PC a drag's moves can come more than the
  // settle apart; the map then settles between them, and rewrites the URL (6.1b, ruling 2).
  await page.addInitScript(() => {
    const w = window as unknown as {
      __still: number[];
      __moves: number[];
      __pressed: number[];
    };
    w.__still = [];
    w.__moves = [];
    w.__pressed = [];
    addEventListener(
      "pointermove",
      (e) => {
        w.__moves.push(performance.now());
        if (e.buttons !== 0) w.__pressed.push(performance.now());
      },
      true,
    );
    const replace = history.replaceState.bind(history);
    history.replaceState = (...args: Parameters<History["replaceState"]>) => {
      const before = location.href;
      replace(...args);
      if (location.href !== before)
        w.__still.push(performance.now() - (w.__moves.at(-1) ?? -Infinity));
    };
  });
  const instrument = () =>
    page.evaluate(() => {
      const w = window as unknown as { __still: number[]; __pressed: number[] };
      return { still: [...w.__still], pressed: [...w.__pressed] };
    });
  await openMap(page);
  const pointer = new Pointer(page, isPhone(info));
  const vp = await viewport(page);
  const mid = { x: vp.x + vp.width / 2, y: vp.y + vp.height / 2 };
  await page.mouse.move(mid.x, mid.y);
  await page.mouse.wheel(0, -300);
  await settle(page);
  await expect(page).toHaveURL(/[?&]v=/);
  const historyLength = await page.evaluate(() => history.length);
  const before = await instrument();

  await pointer.drag(
    { x: mid.x + 60, y: mid.y + 40 },
    { x: mid.x - 60, y: mid.y - 20 },
  );
  // During the drag v is not rewritten on every frame; after it settles it is. The URL already
  // held a v from the wheel, so wait for the one that is the view the map shows now.
  const vInUrl = () => new URL(page.url()).searchParams.get("v");
  await expect
    .poll(
      async () => {
        const [s, cx, cy] = await viewText(page);
        return `${cx},${cy},${s}` === vInUrl();
      },
      { message: "v in the URL is the view shown" },
    )
    .toBe(true);
  await settle(page);
  const [s, cx, cy] = await viewText(page);
  expect(vInUrl()).toBe(`${cx},${cy},${s}`);
  expect(await page.evaluate(() => history.length)).toBe(historyLength);
  // One drag of twenty moves rewrites the URL once it settles, not once a frame: each rewrite
  // comes when the pointer has been still for the settle, and there is one, and one more only for
  // each pause of the settle or longer between the drag's moves (none on a quiet PC).
  const after = await instrument();
  const still = after.still.slice(before.still.length);
  const pressed = after.pressed.slice(before.pressed.length);
  const pauses = pressed.filter(
    (t, i) => i > 0 && t - pressed[i - 1] >= MOTION.settle,
  ).length;
  const told = `ms the pointer had been still at each rewrite: ${still.map((ms) => ms.toFixed(1)).join(", ")}; ${pauses} pauses in the drag`;
  expect(still.length, told).toBeGreaterThanOrEqual(1);
  expect(
    still.filter((ms) => ms < MOTION.settle - 1),
    told,
  ).toEqual([]);
  expect(still.length, told).toBeLessThanOrEqual(1 + pauses);

  await page.reload();
  await expect(page.getByTestId("map")).toHaveAttribute("data-ready", "true");
  expect(await viewText(page)).toEqual([s, cx, cy]);
});

test("ruling 4: a double click zooms in by 1.5 about its point; + and - zoom about the middle", async ({
  page,
}, info) => {
  await openMap(page, "?v=16.00,76.21,20.00");
  const pointer = new Pointer(page, isPhone(info));
  const vp = await viewport(page);
  const at = { x: vp.x + vp.width * 0.4, y: vp.y + vp.height * 0.4 };
  // 5.1c, ruling 9: on the phone the first click opens the sheet at half, so the point moves into
  // the middle of the map area the half sheet leaves (where shared ruling 4 moves nothing).
  if (isPhone(info)) {
    const bottom = Math.round(0.52 * vp.height) + 52;
    at.y = vp.y + vp.bands.top + (vp.height - vp.bands.top - bottom) / 2;
  }
  const hex = await hexUnder(page, at.x, at.y);
  await pointer.click(at.x, at.y);
  await pointer.click(at.x, at.y);
  await settle(page);
  expect((await viewText(page))[0]).toBe("30.00");
  expect(await hexUnder(page, at.x, at.y)).toBe(hex);

  // 5.1b (§7, shared ruling 3): + and − zoom about the middle of the map area, which the double
  // click's selection and the phone's bands move off the middle of the map element.
  const middle = await areaMiddlePoint(page);
  await page.keyboard.press("+");
  await settle(page);
  let st = await mapState(page);
  expect(two(st.s)).toBe("45.00");
  const after = await areaMiddlePoint(page);
  expect(Math.abs(after.x - middle.x)).toBeLessThan(0.02);
  expect(Math.abs(after.y - middle.y)).toBeLessThan(0.02);
  await page.keyboard.press("-");
  await page.keyboard.press("-");
  await settle(page);
  st = await mapState(page);
  expect(two(st.s)).toBe("20.00");
});
