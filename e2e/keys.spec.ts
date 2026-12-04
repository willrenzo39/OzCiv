// Session 5.3b's acceptance rows 1 to 10, on the built site: the keys, the address during a fly and
// the drawer's loading (PHASES 5.3b). Every row runs on the desktop project at 1,440 × 900 unless it
// says otherwise; row 10 runs on the phone project.
import {
  expect,
  test,
  type Page,
  type Request,
  type Route,
} from "@playwright/test";
import {
  hexOnPage,
  isPhone,
  openMap,
  Pointer,
  settle,
  viewport,
} from "./map-helpers";

const panel = (page: Page) => page.getByTestId("panel");
const panelBody = (page: Page) => page.getByTestId("panel-body");
const drawer = (page: Page) => page.getByTestId("receipts");
const railButton = (page: Page) =>
  page
    .getByRole("navigation", { name: "Layers" })
    .getByRole("button", { name: "Data & Sources", exact: true });
const field = (page: Page) =>
  page.getByRole("combobox", { name: "Search regions and places" });

/** Whether the rail's Data & Sources button has the focus. */
const focusIsRail = (page: Page) =>
  railButton(page).evaluate((el) => el === document.activeElement);

/**
 * Every script the page asks for from now on (the drawer's code, whatever its name in this build) is
 * handled by `handle`. The scripts of the first load have all arrived by the time the map is ready.
 */
async function routeLateScripts(
  page: Page,
  handle: (route: Route, request: Request) => Promise<void> | void,
) {
  await page.route("**/*.js", (route, request) => handle(route, request));
}

test.describe("on the desktop", () => {
  test.beforeEach(({}, info) => {
    test.skip(isPhone(info), "rows 1 to 9 run on the desktop project");
  });

  test("acceptance row 1: an arrow key after a click in the panel scrolls the panel", async ({
    page,
  }) => {
    const map = await openMap(page, "?r=11703");
    await expect(map).toHaveAttribute("data-selected", "11703");
    await panel(page).getByTestId("yields-line").click();
    for (let i = 0; i < 3; i++) await page.keyboard.press("ArrowDown");
    await page.waitForTimeout(300);
    await expect(map).toHaveAttribute("data-selected", "11703");
    expect(
      await panelBody(page).evaluate((el) => el.scrollTop),
    ).toBeGreaterThan(0);
  });

  test("acceptance row 2: an arrow key with the focus on nothing is the browser's", async ({
    page,
  }) => {
    const map = await openMap(page, "?r=11703");
    expect(
      await page.evaluate(() => document.activeElement === document.body),
    ).toBe(true);
    await page.evaluate(() => {
      const w = window as unknown as { __prevented: boolean[] };
      w.__prevented = [];
      window.addEventListener("keydown", (e) =>
        w.__prevented.push(e.defaultPrevented),
      );
    });
    await page.keyboard.press("ArrowLeft");
    await page.waitForTimeout(200);
    await expect(map).toHaveAttribute("data-selected", "11703");
    expect(
      await page.evaluate(
        () => (window as unknown as { __prevented: boolean[] }).__prevented,
      ),
    ).toEqual([false]);
    await map.focus();
    await page.keyboard.press("ArrowLeft");
    await expect(map).toHaveAttribute("data-selected", "11702");
  });

  test("acceptance row 3: a click on the map aims the keys at it", async ({
    page,
  }) => {
    const map = await openMap(page);
    const tile = await hexOnPage(page, 11169);
    await page.mouse.click(tile.x, tile.y);
    await expect(map).toHaveAttribute("data-selected", "11703");
    expect(await map.evaluate((el) => el === document.activeElement)).toBe(
      true,
    );
    await page.keyboard.press("ArrowLeft");
    await expect(map).toHaveAttribute("data-selected", "11702");
  });

  test("acceptance row 4: the address during a search's fly is the one it settles at", async ({
    page,
  }) => {
    const map = await openMap(page);
    const vp = await viewport(page);
    const mid = { x: vp.x + vp.width / 2, y: vp.y + vp.height / 2 };
    await new Pointer(page, false).drag(
      { x: mid.x + 60, y: mid.y + 40 },
      { x: mid.x - 60, y: mid.y - 20 },
    );
    await settle(page);
    await expect(page).toHaveURL(/[?&]v=/);
    await field(page).fill("byron");
    await field(page).press("Enter");
    const during = await page.evaluate(
      () => location.pathname + location.search,
    );
    await expect(map).toHaveAttribute("data-selected", /.+/);
    await page.waitForTimeout(1500);
    await settle(page);
    const after = await page.evaluate(
      () => location.pathname + location.search,
    );
    expect(after).toBe("/r/richmond-valley-coastal");
    expect(during).toBe(after);
  });

  test("acceptance row 5: a failed load of the drawer's code is tried again", async ({
    page,
  }) => {
    const map = await openMap(page, "?r=11703");
    let fail = true;
    const asked: string[] = [];
    await routeLateScripts(page, (route, request) => {
      asked.push(request.url());
      if (fail) return route.abort();
      return route.continue();
    });
    await railButton(page).click();
    await page.waitForTimeout(2000);
    expect(asked.length).toBeGreaterThan(0);
    await expect(drawer(page)).toHaveCount(0);
    expect(await focusIsRail(page)).toBe(true);
    await map.focus();
    await page.keyboard.press("ArrowLeft");
    await expect(map).toHaveAttribute("data-selected", "11702");

    fail = false;
    await railButton(page).click();
    await expect(drawer(page)).toBeVisible();
  });

  test("acceptance row 6: the map's keys change nothing while the drawer's code loads", async ({
    page,
  }) => {
    const map = await openMap(page, "?r=11703&vs=20604");
    const held: Route[] = [];
    let release = () => {};
    const released = new Promise<void>((r) => (release = r));
    await routeLateScripts(page, async (route) => {
      held.push(route);
      await released;
      await route.continue();
    });
    const state = () =>
      map.evaluate((el) => {
        const d = (el as HTMLElement).dataset;
        return [d.selected, d.compare, d.layer, d.s];
      });
    const before = await state();
    await railButton(page).click();
    await expect.poll(() => held.length).toBeGreaterThan(0);
    for (const key of ["c", "2", "+", "/", "ArrowUp"])
      await page.keyboard.press(key);
    await page.waitForTimeout(500);
    expect(await state()).toEqual(before);
    expect(
      await field(page).evaluate((el) => el === document.activeElement),
    ).toBe(false);
    await expect(drawer(page)).toHaveCount(0);
    release();
    await expect(drawer(page)).toBeVisible();
  });

  test("acceptance row 7: Esc while the drawer's code loads cancels the opening", async ({
    page,
  }) => {
    const map = await openMap(page, "?r=11703&vs=20604");
    const held: Route[] = [];
    let release = () => {};
    const released = new Promise<void>((r) => (release = r));
    await routeLateScripts(page, async (route) => {
      held.push(route);
      await released;
      await route.continue();
    });
    await railButton(page).click();
    await expect.poll(() => held.length).toBeGreaterThan(0);
    await page.keyboard.press("Escape");
    release();
    await page.waitForTimeout(1000);
    await expect(drawer(page)).toHaveCount(0);
    await expect(map).toHaveAttribute("data-compare", "20604");
    expect(await focusIsRail(page)).toBe(true);
  });

  test("acceptance row 8: the search field takes at most 80 characters", async ({
    page,
  }) => {
    await openMap(page);
    expect(
      await field(page).evaluate((el) => (el as HTMLInputElement).maxLength),
    ).toBe(80);
    await field(page).click();
    await page.keyboard.type("x".repeat(100));
    expect(await field(page).inputValue()).toHaveLength(80);
  });

  test("acceptance row 9: the head's Share is named for what it shares", async ({
    page,
  }) => {
    await openMap(page, "?r=11703");
    await expect(
      panel(page).getByRole("button", {
        name: "Share this region",
        exact: true,
      }),
    ).toHaveCount(1);
    await openMap(page, "?r=11703&vs=20604");
    await expect(
      panel(page).getByRole("button", {
        name: "Share this comparison",
        exact: true,
      }),
    ).toHaveCount(1);
    await expect(
      page.getByRole("button", { name: "Share this region", exact: true }),
    ).toHaveCount(0);
  });
});

test("acceptance row 10: the grabber's description follows the sheet's height", async ({
  page,
}, info) => {
  test.skip(!isPhone(info), "row 10 runs on the phone project");
  await openMap(page, "?r=11703");
  const grabber = page.getByRole("button", {
    name: "Resize panel",
    exact: true,
  });
  const DESCRIPTIONS: Record<string, string> = {
    peek: "Panel at the peek",
    half: "Panel at half height",
    full: "Panel at full height",
  };
  await expect(panel(page)).toHaveAttribute("data-sheet", "half");
  await expect(grabber).toHaveAccessibleDescription("Panel at half height");
  const seen = new Set<string>();
  for (let i = 0; i < 3; i++) {
    const was = await panel(page).getAttribute("data-sheet");
    await grabber.tap();
    await expect(panel(page)).not.toHaveAttribute("data-sheet", was!);
    await page.waitForTimeout(700);
    const now = (await panel(page).getAttribute("data-sheet"))!;
    seen.add(now);
    await expect(grabber).toHaveAccessibleDescription(DESCRIPTIONS[now]);
  }
  expect([...seen].sort()).toEqual(["full", "half", "peek"]);
});

test("review: under reduced motion the address is the settled one from the key press too", async ({
  page,
}, info) => {
  test.skip(isPhone(info), "one check is enough");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openMap(page);
  const vp = await viewport(page);
  const mid = { x: vp.x + vp.width / 2, y: vp.y + vp.height / 2 };
  await new Pointer(page, false).drag(
    { x: mid.x + 60, y: mid.y + 40 },
    { x: mid.x - 60, y: mid.y - 20 },
  );
  await settle(page);
  await expect(page).toHaveURL(/[?&]v=/);
  await field(page).fill("byron");
  await field(page).press("Enter");
  const during = await page.evaluate(() => location.pathname + location.search);
  await settle(page);
  expect(during).toBe("/r/richmond-valley-coastal");
  expect(await page.evaluate(() => location.pathname + location.search)).toBe(
    during,
  );
});
