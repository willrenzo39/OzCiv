// Session 5.2d's acceptance rows 1 to 7, on the built site (PHASES §7): the five journeys of PLAN
// §13.3 at three sizes, nothing leaving the site, and the honesty checks of PLAN §13.5. "At three
// sizes" (shared ruling 13): the desktop project at 1,440 × 900 and at 1,024 × 768, and the phone
// project. Each journey starts from a cold load and goes by what a visitor does: typing, clicking,
// tapping, scrolling and pressing keys (ruling 1). Every journey records each request the page
// makes and checks its host at the end (ruling 2, row 6).
import {
  expect,
  test,
  type CDPSession,
  type Locator,
  type Page,
} from "@playwright/test";
import { readSiteFile } from "../src/test/site-files";
import { regionIndexOf } from "../src/lib/topology";
import { regionView, territoryBox } from "../src/lib/view";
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
  viewText,
} from "./map-helpers";

type Box = { x: number; y: number; width: number; height: number };

const panel = (page: Page) => page.getByTestId("panel");
const panelBody = (page: Page) => page.getByTestId("panel-body").first();
const regionName = (page: Page) =>
  panel(page).getByRole("heading", { level: 2 });
const field = (page: Page) =>
  page.getByRole("combobox", { name: "Search regions and places" });
const option = (page: Page, name: string) =>
  page.getByRole("option").filter({ hasText: name });
const drawer = (page: Page) => page.getByTestId("receipts");
const metric = (page: Page, id: string) =>
  panel(page).locator(`[data-metric="${id}"]`);
const INCOME = "median_household_income_weekly";

/** Past the fly (600 ms), the sheet's move, the map's slide and the settle after them. */
const SETTLED = 1200;

const SIZES = [
  { name: "1440x900", width: 1440, height: 900 },
  { name: "1024x768", width: 1024, height: 768 },
  { name: "phone", width: 0, height: 0 },
] as const;
type Size = (typeof SIZES)[number];

async function atSize(page: Page, size: Size, phone: boolean) {
  test.skip(phone !== (size.name === "phone"), "a row for the other project");
  if (size.width)
    await page.setViewportSize({ width: size.width, height: size.height });
}

async function boxOf(locator: Locator): Promise<Box> {
  const box = await locator.boundingBox();
  if (!box) throw new Error("no box");
  return box;
}

/** A click on the desktop project, a finger's tap at the control's middle on the phone. */
async function press(page: Page, locator: Locator, phone: boolean) {
  if (!phone) {
    await locator.click();
    return;
  }
  await locator.scrollIntoViewIfNeeded();
  const b = await boxOf(locator);
  await new Pointer(page, true).click(b.x + b.width / 2, b.y + b.height / 2);
}

/**
 * Ruling 2: every request the page makes, and every web socket it opens, is recorded; a `data:` or
 * `blob:` address has no host and is left out.
 */
function recordRequests(page: Page): string[] {
  const urls: string[] = [];
  page.context().on("request", (r) => urls.push(r.url()));
  page.on("websocket", (ws) => urls.push(ws.url()));
  return urls;
}

function expectOnlyOwnHost(urls: string[], baseURL: string | undefined) {
  const own = new URL(baseURL ?? "http://localhost:4173").host;
  expect(urls.length).toBeGreaterThan(0);
  const away = urls.filter((u) => {
    const url = new URL(u);
    if (url.protocol === "data:" || url.protocol === "blob:") return false;
    return url.host !== own;
  });
  expect(away, "requests to another host").toEqual([]);
}

/** Types into the search field as a visitor does and chooses the result naming `name`. */
async function searchAndChoose(
  page: Page,
  phone: boolean,
  text: string,
  name: string,
) {
  await press(page, field(page), phone);
  await field(page).pressSequentially(text, { delay: 20 });
  const result = option(page, name).first();
  await expect(result).toBeVisible();
  await press(page, result, phone);
}

/** A slow one-finger swipe up the sheet's body, repeated until `target` is in view (ruling 1). */
async function swipeUntilVisible(page: Page, target: Locator) {
  const body = panelBody(page);
  const cdp = await page.context().newCDPSession(page);
  try {
    await swipes(page, cdp, body, target);
  } finally {
    await cdp.detach();
  }
}

async function swipes(
  page: Page,
  cdp: CDPSession,
  body: Locator,
  target: Locator,
) {
  for (let n = 0; n < 12; n++) {
    const t = await boxOf(target);
    const b = await boxOf(body);
    if (t.y >= b.y && t.y + Math.min(t.height, 40) <= b.y + b.height - 8)
      return;
    const x = b.x + b.width / 2;
    const touch = (type: string, y?: number) =>
      cdp.send("Input.dispatchTouchEvent", {
        type: type as "touchStart",
        touchPoints: y === undefined ? [] : [{ x, y, id: 0 }],
      });
    const from = b.y + b.height * 0.75;
    const to = b.y + b.height * 0.25;
    await touch("touchStart", from);
    for (let i = 1; i <= 30; i++) {
      await touch("touchMove", from + ((to - from) * i) / 30);
      await page.waitForTimeout(20);
    }
    await touch("touchEnd");
    await page.waitForTimeout(300);
  }
  throw new Error("the swipes did not bring the target into view");
}

/** The search for "sydney inner" that journeys 2, 3 and 4 start with (ruling 1). */
async function reachSydney(page: Page, phone: boolean) {
  await openMap(page);
  await searchAndChoose(page, phone, "sydney inner", "Sydney Inner City");
  await expect(mapRoot(page)).toHaveAttribute("data-selected", "11703");
  await expect(regionName(page)).toHaveText("Sydney Inner City");
  await page.waitForTimeout(SETTLED);
}

for (const size of SIZES) {
  test(`acceptance rows 1 and 6: journey 1, search "Byron" (${size.name})`, async ({
    page,
    baseURL,
  }, info) => {
    const phone = isPhone(info);
    await atSize(page, size, phone);
    const urls = recordRequests(page);
    await openMap(page);
    await searchAndChoose(page, phone, "Byron", "Richmond Valley - Coastal");
    await expect(mapRoot(page)).toHaveAttribute("data-selected", "11201");
    await expect(panel(page)).toBeVisible();
    await expect(regionName(page)).toHaveText("Richmond Valley - Coastal");
    if (phone) await expect(panel(page)).toHaveAttribute("data-sheet", "half");
    await page.waitForTimeout(SETTLED);
    expectOnlyOwnHost(urls, baseURL);
  });

  test(`acceptance rows 2 and 6: journey 2, a tile, a figure and its source (${size.name})`, async ({
    page,
    baseURL,
  }, info) => {
    const phone = isPhone(info);
    await atSize(page, size, phone);
    const urls = recordRequests(page);
    await reachSydney(page, phone);
    await press(
      page,
      page.getByRole("button", { name: "Close panel", exact: true }),
      phone,
    );
    await expect(panel(page)).toBeHidden();
    await expect(mapRoot(page)).toHaveAttribute("data-selected", "");
    // Ruling 1: the map slides back as the panel closes; the tap waits for it.
    await page.waitForTimeout(SETTLED);
    await expect.poll(() => new URL(page.url()).pathname).toBe("/");
    expect(new URL(page.url()).searchParams.get("v")).toBeTruthy();

    const tile = await hexOnPage(page, 11169);
    const vp = await viewport(page);
    expect(tile.x).toBeGreaterThan(vp.x);
    expect(tile.x).toBeLessThan(vp.x + vp.width - vp.bands.right);
    expect(tile.y).toBeGreaterThan(vp.y + vp.bands.top);
    expect(tile.y).toBeLessThan(vp.y + vp.height - vp.bands.bottom);
    expect(await hexUnder(page, tile.x, tile.y)).toBe(11169);
    await new Pointer(page, phone).click(tile.x, tile.y);
    await expect(mapRoot(page)).toHaveAttribute("data-selected", "11703");
    await page.waitForTimeout(SETTLED);

    const row = metric(page, INCOME);
    const rowButton = row.getByRole("button").first();
    if (phone) {
      await expect(panel(page)).toHaveAttribute("data-sheet", "half");
      await swipeUntilVisible(page, rowButton);
    }
    await press(page, rowButton, phone);
    await expect(rowButton).toHaveAttribute("aria-expanded", "true");
    await press(
      page,
      row.getByRole("button", { name: "Open in Data & Sources", exact: true }),
      phone,
    );
    await expect(drawer(page)).toBeVisible();
    await expect(drawer(page)).toHaveAttribute("data-tab", "sources");
    const entry = drawer(page).locator('[data-source="a4-census-gcp"]');
    await expect(entry).toBeInViewport();
    await expect(entry).toBeFocused();
    await expect(entry).toContainText("CC BY 4.0");
    // The one link out is checked by its href, not followed (ruling 2).
    const source = (
      readSiteFile("sources") as {
        sources: { id: string; title: string; url: string }[];
      }
    ).sources.find((s) => s.id === "a4-census-gcp")!;
    const link = entry.getByRole("link", { name: source.title, exact: true });
    await expect(link).toHaveAttribute("href", source.url);
    await expect(link).toHaveAttribute("rel", "noopener noreferrer");
    expectOnlyOwnHost(urls, baseURL);
  });

  test(`acceptance rows 3 and 6: journey 3, "Why this badge" (${size.name})`, async ({
    page,
    baseURL,
  }, info) => {
    const phone = isPhone(info);
    await atSize(page, size, phone);
    const urls = recordRequests(page);
    await reachSydney(page, phone);
    const why = panel(page).locator("details");
    if (phone) {
      const summary = why.locator("summary");
      await swipeUntilVisible(page, summary);
      await press(page, summary, phone);
    }
    await expect(why).toHaveAttribute("open", "");
    const checks = why.getByTestId("check");
    await expect(checks).toHaveCount(2);
    const want = [
      ["at least 2.5", "5.76"],
      ["at least 1.5", "4.10"],
    ];
    for (const [i, [threshold, value]] of want.entries()) {
      const check = checks.nth(i);
      await expect(check).toBeVisible();
      await expect(check).toHaveAttribute("data-pass", "true");
      await expect(check).toContainText("✓");
      await expect(check).toContainText(threshold);
      await expect(check.locator("b")).toHaveText(value);
    }
    expectOnlyOwnHost(urls, baseURL);
  });

  test(`acceptance rows 4 and 6: journey 4, compare two tiles (${size.name})`, async ({
    page,
    baseURL,
  }, info) => {
    const phone = isPhone(info);
    await atSize(page, size, phone);
    const urls = recordRequests(page);
    await reachSydney(page, phone);
    await press(
      page,
      page.getByRole("button", {
        name: "Compare with another region",
        exact: true,
      }),
      phone,
    );
    await expect(panel(page)).toHaveAttribute("data-picking", "true");
    if (phone) await page.waitForTimeout(SETTLED);
    await searchAndChoose(page, phone, "melbourne city", "Melbourne City");
    await expect(panel(page)).toHaveAttribute("data-compare", "20604");
    const head = page.getByTestId("compare-head");
    await expect(
      head.getByTestId("compare-a").getByRole("heading", { level: 2 }),
    ).toHaveText("Sydney Inner City");
    await expect(
      head.getByTestId("compare-b").getByRole("heading", { level: 2 }),
    ).toHaveText("Melbourne City");
    await page.waitForTimeout(SETTLED);

    const row = metric(page, INCOME);
    const a = row.getByTestId("value-a");
    const b = row.getByTestId("value-b");
    if (phone) await swipeUntilVisible(page, a);
    await expect(a).toBeVisible();
    await expect(a).toContainText("$2,222");
    await expect(a).toContainText("A");
    await expect(b).toContainText("$1,677");
    await expect(b).toContainText("B");
    expect((await boxOf(a)).y).toBeLessThan((await boxOf(b)).y);
    const track = row.getByTestId("track");
    await expect(track.getByTestId("diamond-a")).toBeVisible();
    await expect(track.getByTestId("diamond-b")).toBeVisible();
    expectOnlyOwnHost(urls, baseURL);
  });

  test(`acceptance rows 5 and 6: journey 5, a region link opened cold (${size.name})`, async ({
    page,
    baseURL,
  }, info) => {
    const phone = isPhone(info);
    await atSize(page, size, phone);
    const urls = recordRequests(page);
    await page.goto("/r/sydney-inner-city");
    const map = mapRoot(page);
    await expect(map).toHaveAttribute("data-ready", "true", {
      timeout: 15_000,
    });
    await expect(map).toHaveAttribute("data-selected", "11703");
    await expect(panel(page)).toHaveAttribute("data-region", "11703");
    await expect(regionName(page)).toHaveText("Sydney Inner City");
    if (phone) await expect(panel(page)).toHaveAttribute("data-sheet", "half");
    await page.waitForTimeout(SETTLED);
    const fromLink = await viewText(page);
    const two = (n: number) => n.toFixed(2);
    const v = regionView(
      await viewport(page),
      territoryBox(data, topo, regionIndexOf(topo, "11703")),
    );
    expect(fromLink).toEqual([two(v.s), two(v.cx), two(v.cy)]);

    const card = await page.request.get("/share/sydney-inner-city/card.png");
    expect(card.status()).toBe(200);
    expect(card.headers()["content-type"]).toBe("image/png");
    const buf = await card.body();
    expect(buf.readUInt32BE(0)).toBe(0x89504e47);
    expect([buf.readUInt32BE(16), buf.readUInt32BE(20)]).toEqual([1200, 630]);

    // The same view as /?r=11703 gives at this size.
    await openMap(page, "?r=11703");
    await page.waitForTimeout(SETTLED);
    expect(await viewText(page)).toEqual(fromLink);
    expectOnlyOwnHost(urls, baseURL);
  });
}

const PUBLISHERS = [
  ...new Set(
    (
      readSiteFile("sources") as { sources: { publisher: string }[] }
    ).sources.map((s) => s.publisher),
  ),
];

const HONESTY = [
  { code: "11703", name: "Sydney Inner City", checks: 2, noData: 0 },
  { code: "90101", name: "Christmas Island", checks: 1, noData: 5 }, // 4, and declared disasters (6.3a-3)
] as const;

for (const region of HONESTY)
  test(`acceptance row 7: honesty, ${region.name} (${region.code})`, async ({
    page,
  }, info) => {
    test.skip(isPhone(info), "a row that sets the window's size");
    await page.setViewportSize({ width: 1440, height: 900 });
    expect(PUBLISHERS.length).toBeGreaterThanOrEqual(9);
    await openMap(page, `?r=${region.code}`);
    await expect(panel(page)).toHaveAttribute("data-region", region.code);

    // Every one of the panel's 29 rows shows a period and opens a note that names a publisher.
    const rows = panel(page).locator("[data-metric]");
    await expect(rows).toHaveCount(29);
    const ids = await rows.evaluateAll((els) =>
      els.map((el) => el.getAttribute("data-metric") ?? ""),
    );
    expect(ids).toContain("indigenous_share");
    expect(ids).toContain("top_industries");
    let noData = 0;
    let notApplicable = 0;
    for (const id of ids) {
      const row = metric(page, id);
      const button = row.getByRole("button").first();
      const period = button.locator("span.text-muted").first();
      await expect(period, `${id}'s period`).toHaveText(/\d{4}/);
      const text = (await button.textContent()) ?? "";
      if (text.includes("no data")) noData++;
      if (text.includes("not applicable")) notApplicable++;
      await button.click();
      await expect(button).toHaveAttribute("aria-expanded", "true");
      const note = row.locator(
        `[id="${await button.getAttribute("aria-controls")}"]`,
      );
      const words = (await note.textContent()) ?? "";
      expect(
        PUBLISHERS.some((p) => words.includes(p)),
        `${id}'s note names a publisher: ${words}`,
      ).toBe(true);
      await button.click();
      await expect(button).toHaveAttribute("aria-expanded", "false");
    }
    expect(noData).toBe(region.noData);
    expect(notApplicable).toBe(1);

    // Every yield, all six, has its real figure or "no data".
    const strip = panel(page).locator(".sheet-yields > button");
    await expect(strip).toHaveCount(6);
    for (let i = 0; i < 6; i++) {
      const cell = strip.nth(i);
      const number = (await cell.locator(".sheet-yield").textContent()) ?? "";
      const figure =
        (await cell.locator("span.whitespace-nowrap").textContent()) ?? "";
      if (/\d/.test(number)) expect(figure, `yield ${i}`).toMatch(/\d/);
      else expect(figure, `yield ${i}`).toBe("no data");
    }
    if (region.code === "90101") {
      const housing = panel(page).getByRole("button", { name: /^Housing\b/ });
      await expect(housing).toContainText("no data");
    }

    // The badge shows its rule: each condition with its threshold and the region's value.
    const checks = panel(page).locator("details").getByTestId("check");
    await expect(checks).toHaveCount(region.checks);
    for (let i = 0; i < region.checks; i++) {
      await expect(checks.nth(i).locator("span").nth(1)).toHaveText(
        /: at (least|most) [\d,.]+/,
      );
      await expect(checks.nth(i).locator("b")).toHaveText(/\d/);
    }

    // The second tab of Receipts lists the eleven cities.
    await panel(page)
      .getByRole("button", { name: "Where the map bends", exact: true })
      .click();
    await expect(drawer(page)).toHaveAttribute("data-tab", "bends");
    const cities = data.map.cities
      .filter((c) => c.enlarged)
      .map((c) => c.shortName);
    expect(cities).toHaveLength(11);
    const listed = await drawer(page)
      .locator("tbody tr[data-city]")
      .evaluateAll((els) => els.map((el) => el.getAttribute("data-city")));
    expect(listed.sort()).toEqual([...cities].sort());
  });
