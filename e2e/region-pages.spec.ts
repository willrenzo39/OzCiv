// Session 5.2c's acceptance rows 3 to 9, on the built site and on the files in out/: a page and a
// share image for each region, the address that follows the selection, Share and Copy link (PHASES
// §7). A row that sets the window's size runs on the desktop project only; a touch row on the phone
// project only (shared ruling 13). Rows that only read out/ run once, on the desktop project.
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { expect, test, type Page, type TestInfo } from "@playwright/test";
import { panelModel } from "../src/lib/panel";
import { regionIndexOf } from "../src/lib/topology";
import { regionView, territoryBox } from "../src/lib/view";
import {
  data,
  expectColour,
  hexOnPage,
  isPhone,
  mapRoot,
  Pointer,
  settle,
  topo,
  viewport,
  viewText,
} from "./map-helpers";
import { readPng } from "./png";

const OUT = join(process.cwd(), "out");
const regions = data.regions.regions;
const PNG_SIGNATURE = Buffer.from([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
]);
const SYDNEY = "sydney-inner-city";
const SYDNEY_TITLE = "Sydney Inner City · Finance District | OzCiv";
const HOME_TITLE = "OzCiv: Australia in 11,329 hexes, every number sourced";

const desktopOnly = (info: TestInfo) =>
  test.skip(isPhone(info), "reads out/ or sets the window's size");

const two = (n: number) => n.toFixed(2);

async function openPath(page: Page, path: string) {
  await page.goto(path);
  const map = mapRoot(page);
  // 15 s, as openMap: headless Chromium sometimes holds a page's first frame for about 4.9 s.
  await expect(map).toHaveAttribute("data-ready", "true", { timeout: 15_000 });
  return map;
}

/** The width and height a PNG's header gives. */
function pngSize(buf: Buffer) {
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
}

function expectCard(file: string) {
  expect(existsSync(file), file).toBe(true);
  const buf = readFileSync(file);
  expect(buf.subarray(0, 8).equals(PNG_SIGNATURE), file).toBe(true);
  expect(pngSize(buf), file).toEqual({ width: 1200, height: 630 });
  expect(statSync(file).size, file).toBeLessThan(300_000);
}

function decode(text: string): string {
  return text
    .replace(/&#x([0-9a-f]+);/gi, (_, h) =>
      String.fromCodePoint(parseInt(h, 16)),
    )
    .replace(/&#([0-9]+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");
}

function titleOf(html: string): string {
  const m = /<title>([^<]*)<\/title>/.exec(html);
  return m ? decode(m[1]) : "";
}

/** The content of a `<meta>` named by `property` or `name`, or null. */
function meta(html: string, key: string): string | null {
  for (const m of html.matchAll(/<meta\b[^>]*>/g)) {
    const tag = m[0];
    const named = new RegExp(
      `\\b(property|name)="${key.replace(/[:.]/g, "\\$&")}"`,
    );
    if (!named.test(tag)) continue;
    const content = /\bcontent="([^"]*)"/.exec(tag);
    return content ? decode(content[1]) : null;
  }
  return null;
}

/** A hex next to `id` that is in another region. */
function neighbourInAnotherRegion(id: number): number {
  for (let k = 0; k < 6; k++) {
    const n = topo.neighbours[id * 6 + k];
    if (
      n >= 0 &&
      data.hexes.region[n] >= 0 &&
      data.hexes.region[n] !== data.hexes.region[id]
    )
      return n;
  }
  throw new Error(`hex ${id} has no neighbour in another region`);
}

test("acceptance row 3: one page and one picture for each region", async ({}, info) => {
  desktopOnly(info);
  const pages = readdirSync(join(OUT, "r")).filter((f) => f.endsWith(".html"));
  expect(pages.sort()).toEqual(regions.map((r) => `${r.slug}.html`).sort());
  expect(pages).toHaveLength(340);
  const cards = readdirSync(join(OUT, "share"));
  expect(cards.sort()).toEqual(regions.map((r) => r.slug).sort());
  for (const region of regions)
    expectCard(join(OUT, "share", region.slug, "card.png"));
  expectCard(join(OUT, "share-card.png"));
});

test.describe("acceptance row 4: the figures are in the HTML", () => {
  test.use({ javaScriptEnabled: false });
  test("with JavaScript off, /r/sydney-inner-city shows the panel's words", async ({
    page,
  }, info) => {
    test.skip(isPhone(info), "on the desktop project");
    await page.goto(`/r/${SYDNEY}`);
    const panel = page.getByTestId("panel");
    await expect(panel).toHaveAttribute("data-region", "11703");
    await expect(panel).toContainText("Sydney Inner City");
    await expect(panel).toContainText("Finance District");
    await expect(panel).toContainText(
      "Finance is 21% of the jobs here: 5.8 times the national share.",
    );
    await expect(
      panel.locator('[data-metric="median_household_income_weekly"]'),
    ).toContainText("$2,222");
  });
});

test("acceptance row 5: title and share tags", async ({}, info) => {
  desktopOnly(info);
  const html = readFileSync(join(OUT, "r", `${SYDNEY}.html`), "utf8");
  expect(titleOf(html)).toBe(SYDNEY_TITLE);
  const image = meta(html, "og:image") ?? "";
  expect(image).toMatch(/^http/);
  expect(image).toMatch(/\/share\/sydney-inner-city\/card\.png$/);
  expect(meta(html, "og:image:width")).toBe("1200");
  expect(meta(html, "twitter:card")).toBe("summary_large_image");

  const home = readFileSync(join(OUT, "index.html"), "utf8");
  expect(titleOf(home)).toBe(HOME_TITLE);
  expect(meta(home, "og:image") ?? "").toMatch(/^http.*\/share-card\.png$/);
});

const SIZES = [
  { name: "1440 × 900", width: 1440, height: 900 },
  { name: "1024 × 768", width: 1024, height: 768 },
  { name: "phone" },
] as const;

for (const size of SIZES)
  test(`acceptance row 6: journey 5, a region link opened cold (${size.name})`, async ({
    page,
  }, info) => {
    if ("width" in size) {
      test.skip(isPhone(info), "a row that sets the window's size");
      await page.setViewportSize({ width: size.width, height: size.height });
    } else test.skip(!isPhone(info), "the phone project");
    const map = await openPath(page, `/r/${SYDNEY}?layer=gold`);
    await expect(map).toHaveAttribute("data-selected", "11703");
    await expect(map).toHaveAttribute("data-layer", "gold");
    const panel = page.getByTestId("panel");
    await expect(panel).toHaveAttribute("data-region", "11703");
    if (!("width" in size))
      await expect(panel).toHaveAttribute("data-sheet", "half");
    await settle(page);
    const v = regionView(
      await viewport(page),
      territoryBox(data, topo, regionIndexOf(topo, "11703")),
    );
    expect(await viewText(page)).toEqual([two(v.s), two(v.cx), two(v.cy)]);

    const card = await page.request.get(`/share/${SYDNEY}/card.png`);
    expect(card.status()).toBe(200);
    expect(card.headers()["content-type"]).toBe("image/png");
    expect((await card.body()).subarray(0, 8).equals(PNG_SIGNATURE)).toBe(true);
  });

test("acceptance row 7: the address follows the selection", async ({
  page,
}, info) => {
  const map = await openPath(page, "/?v=63.00,136.83,62.0");
  const pointer = new Pointer(page, isPhone(info));
  const historyLength = await page.evaluate(() => history.length);
  await map.evaluate((el) => {
    (el as HTMLElement & { __same?: boolean }).__same = true;
  });
  const path = () => new URL(page.url()).pathname;

  const sydney = await hexOnPage(page, 11169);
  await pointer.click(sydney.x, sydney.y);
  await expect(map).toHaveAttribute("data-selected", "11703");
  await expect.poll(path).toBe(`/r/${SYDNEY}`);

  await page.waitForTimeout(350); // not a double click
  await settle(page); // 5.1f: the map slides when the panel opens at the right
  const other = neighbourInAnotherRegion(11169);
  const otherRegion = regions[data.hexes.region[other]];
  const at = await hexOnPage(page, other);
  await pointer.click(at.x, at.y);
  await expect(map).toHaveAttribute("data-selected", otherRegion.code);
  await expect.poll(path).toBe(`/r/${otherRegion.slug}`);

  await page.keyboard.press("Escape");
  await expect(map).toHaveAttribute("data-selected", "");
  await expect.poll(path).toBe("/");
  expect(await page.evaluate(() => history.length)).toBe(historyLength);
  expect(
    await map.evaluate(
      (el) => (el as HTMLElement & { __same?: boolean }).__same === true,
    ),
  ).toBe(true);

  await openPath(page, "/?r=11703&layer=gold");
  await settle(page);
  await expect
    .poll(() => {
      const url = new URL(page.url());
      return `${url.pathname}${url.search}`;
    })
    .toBe(`/r/${SYDNEY}?layer=gold`);

  // After a drag settles on a region page, a reload of the address gives the same view.
  const regionMap = await openPath(page, `/r/${SYDNEY}`);
  await settle(page);
  const vp = await viewport(page);
  const mid = {
    x: vp.x + (vp.width - vp.bands.right) / 2,
    y: vp.y + vp.bands.top + (vp.height - vp.bands.top - vp.bands.bottom) / 2,
  };
  await pointer.drag(
    { x: mid.x + 50, y: mid.y + 30 },
    { x: mid.x - 40, y: mid.y - 25 },
  );
  await settle(page);
  const before = await viewText(page);
  expect(await regionMap.getAttribute("data-selected")).toBe("11703");
  await expect(page).toHaveURL(/[?&]v=/);
  await page.reload();
  await expect(mapRoot(page)).toHaveAttribute("data-ready", "true", {
    timeout: 15_000,
  });
  await settle(page);
  expect(await viewText(page)).toEqual(before);
});

test.describe("acceptance row 8: Share and Copy link", () => {
  test.use({ permissions: ["clipboard-read", "clipboard-write"] });

  test("at 1,440 × 900: Copy link and the Share button", async ({
    page,
  }, info) => {
    test.skip(isPhone(info), "a row that sets the window's size");
    await page.setViewportSize({ width: 1440, height: 900 });
    await openPath(page, `/r/${SYDNEY}`);
    await settle(page);
    const notice = page.getByRole("status");

    await page.getByRole("button", { name: "Copy link", exact: true }).click();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
      page.url(),
    );
    await expect(notice).toHaveText("Link copied");
    await expect(notice).toBeHidden({ timeout: 4_000 });

    await page.evaluate(() => {
      (navigator as Navigator & { share: unknown }).share = (
        shared: ShareData,
      ) => {
        (window as unknown as { __shared: ShareData }).__shared = shared;
        return Promise.resolve();
      };
    });
    const share = page.getByRole("button", {
      name: "Share this region",
      exact: true,
    });
    const box = await share.boundingBox();
    expect(box?.width).toBe(36);
    expect(box?.height).toBe(36);
    await share.click();
    expect(
      await page.evaluate(
        () => (window as unknown as { __shared: ShareData }).__shared,
      ),
    ).toEqual({ title: SYDNEY_TITLE, url: page.url() });

    // After a click on another region's tile the document's title is that region's.
    const other = neighbourInAnotherRegion(11169);
    const i = data.hexes.region[other];
    const at = await hexOnPage(page, other);
    await page.mouse.click(at.x, at.y);
    await expect(mapRoot(page)).toHaveAttribute(
      "data-selected",
      regions[i].code,
    );
    const model = panelModel(data, i);
    await expect(page).toHaveTitle(
      `${model.head.name} · ${model.badge.name} | OzCiv`,
    );
  });

  test("on a phone with neither a clipboard nor navigator.share", async ({
    page,
  }, info) => {
    test.skip(!isPhone(info), "the phone project");
    await page.addInitScript(() => {
      delete (Navigator.prototype as unknown as Record<string, unknown>)
        .clipboard;
      delete (Navigator.prototype as unknown as Record<string, unknown>).share;
    });
    await openPath(page, `/r/${SYDNEY}`);
    await settle(page);
    const pointer = new Pointer(page, true);
    const tapOn = async (
      box: { x: number; y: number; width: number; height: number } | null,
    ) => {
      if (!box) throw new Error("no box");
      await pointer.click(box.x + box.width / 2, box.y + box.height / 2);
    };
    const share = page.getByRole("button", {
      name: "Share this region",
      exact: true,
    });
    const shareBox = await share.boundingBox();
    expect(shareBox?.width).toBe(36);
    expect(shareBox?.height).toBe(36);
    const notice = page.getByRole("status");

    await tapOn(shareBox);
    await expect(notice).toContainText("Copy this address:");
    const field = notice.getByRole("textbox");
    await expect(field).toHaveValue(page.url());
    await expect(field).toHaveAttribute("readonly", "");
    const close = notice.getByRole("button", { name: "Close", exact: true });
    const closeBox = await close.boundingBox();
    expect(closeBox?.width).toBe(36);
    expect(closeBox?.height).toBe(36);
    await tapOn(closeBox);
    await expect(notice).toBeHidden();

    await tapOn(await share.boundingBox());
    await expect(notice).toBeVisible();
    // A tap on the map, well clear of the notice and the sheet, puts it away and does nothing else.
    const vp = await viewport(page);
    await pointer.click(vp.x + 40, vp.y + vp.bands.top + 60);
    await expect(notice).toBeHidden();
    await expect(mapRoot(page)).toHaveAttribute("data-selected", "11703");
  });
});

test("acceptance row 9: the card", async ({}, info) => {
  desktopOnly(info);
  const file = join(OUT, "share", SYDNEY, "card.png");
  const png = readPng(readFileSync(file));
  expectColour(png.pixel(10, 10), [245, 238, 221], 1);
  expectColour(png.pixel(914, 315), [245, 237, 201], 8);
  expect(
    readFileSync(file).equals(
      readFileSync(join(OUT, "share", "east-pilbara", "card.png")),
    ),
  ).toBe(false);
});

test("review: the drawer opened from the keyboard puts the address's field away, and Esc closes the drawer", async ({
  page,
}, info) => {
  desktopOnly(info);
  await page.addInitScript(() => {
    delete (Navigator.prototype as unknown as Record<string, unknown>)
      .clipboard;
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await openPath(page, `/r/${SYDNEY}`);
  await settle(page);
  const panel = page.getByTestId("panel");
  await panel
    .locator('[data-metric="median_household_income_weekly"]')
    .getByRole("button")
    .click();
  await page.getByRole("button", { name: "Copy link", exact: true }).click();
  const notice = page.getByRole("status");
  await expect(notice.getByRole("textbox")).toBeFocused();

  await panel
    .getByRole("button", { name: "Open in Data & Sources", exact: true })
    .focus();
  await page.keyboard.press("Enter");
  const drawer = page.getByTestId("receipts");
  await expect(drawer).toBeVisible();
  await expect(notice).toBeHidden();
  await page.keyboard.press("Escape");
  await expect(drawer).toBeHidden();
});

test("review: the menu's Share this map closes the menu, and Esc on the field is the first rung", async ({
  page,
}, info) => {
  desktopOnly(info);
  await page.addInitScript(() => {
    const proto = Navigator.prototype as unknown as Record<string, unknown>;
    delete proto.clipboard;
    delete proto.share;
  });
  await page.setViewportSize({ width: 1024, height: 768 });
  await openPath(page, `/r/${SYDNEY}`);
  await settle(page);
  const menuButton = page.getByRole("button", { name: "Menu", exact: true });
  await menuButton.click();
  await page
    .getByTestId("menu")
    .getByRole("button", { name: "Share this map" })
    .click();
  await expect(page.getByTestId("menu")).toBeHidden();
  const notice = page.getByRole("status");
  await expect(notice.getByRole("textbox")).toBeFocused();
  // From the notice's Close button, where the map's own `Esc` (which skips text fields) would act.
  await page.keyboard.press("Tab");
  await expect(notice.getByRole("button", { name: "Close" })).toBeFocused();

  await page.keyboard.press("Escape");
  await expect(notice).toBeHidden();
  await expect(menuButton).toBeFocused();
  await expect(mapRoot(page)).toHaveAttribute("data-selected", "11703");
  await expect(page.getByTestId("panel")).toBeVisible();
  expect(new URL(page.url()).pathname).toBe(`/r/${SYDNEY}`);
});

// Fable's check of 6e5f3b5 (2026-12-03, ruling 4 amended): the foot strip's right side never moves;
// a city's note that does not fit on one line takes two.
const SEA: [number, number, number] = [15, 61, 74];
const offSea = (p: number[]) =>
  p.slice(0, 3).some((c, i) => Math.abs(c - SEA[i]) > 8);
/** The rightmost x in the foot strip (y 572 to 627) with a pixel off `sea`. */
function footRight(slug: string): number {
  const png = readPng(readFileSync(join(OUT, "share", slug, "card.png")));
  for (let x = png.width - 1; x >= 0; x--)
    for (let y = 572; y <= 627; y++) if (offSea(png.pixel(x, y))) return x;
  return -1;
}

test("review: the foot strip's right side keeps its 22 px on every enlarged city's card", async ({}, info) => {
  desktopOnly(info);
  const codes = new Set(
    data.map.cities.filter((c) => c.enlarged).flatMap((c) => c.regions),
  );
  const cut: string[] = [];
  for (const region of regions.filter((r) => codes.has(r.code))) {
    const png = readPng(
      readFileSync(join(OUT, "share", region.slug, "card.png")),
    );
    outer: for (let x = 1179; x <= 1199; x++)
      for (let y = 572; y <= 627; y++)
        if (offSea(png.pixel(x, y))) {
          cut.push(region.slug);
          break outer;
        }
  }
  expect(codes.size).toBe(206);
  expect(cut).toEqual([]);
});

test("review: Buderim's right side ends where a card with no note ends it", async ({}, info) => {
  desktopOnly(info);
  const plain = footRight("queanbeyan");
  expect(plain).toBeGreaterThan(1100);
  expect(Math.abs(footRight("buderim") - plain)).toBeLessThanOrEqual(1);
});

// Session 6.3a-5, acceptance row 1 (PHASES 6.3a-5, rulings 1 and 2): About and All regions carry a
// description and the home page's card, read from the built files.
const SHARED_PAGES = [
  {
    file: "about.html",
    title: "About | OzCiv",
    path: "/about",
    description:
      "What OzCiv is, how to read it, where the map bends the truth, and how it is made.",
  },
  {
    file: "regions.html",
    title: "All regions | OzCiv",
    path: "/regions",
    description:
      "All 340 regions in one table, each with its badge, its six yields and its figures. Sort by any column.",
  },
] as const;

test("6.3a-5 row 1: About and All regions carry share tags", async ({}, info) => {
  desktopOnly(info);
  for (const p of SHARED_PAGES) {
    const html = readFileSync(join(OUT, p.file), "utf8");
    expect(titleOf(html), p.file).toBe(p.title);
    expect(meta(html, "description"), p.file).toBe(p.description);
    expect(meta(html, "og:description"), p.file).toBe(p.description);
    expect(meta(html, "og:title"), p.file).toBe(p.title);
    const url = meta(html, "og:url") ?? "";
    expect(url, p.file).toMatch(/^http/);
    expect(url.endsWith(p.path), p.file).toBe(true);
    const image = meta(html, "og:image") ?? "";
    expect(image, p.file).toMatch(/^http.*\/share-card\.png$/);
    expect(meta(html, "og:image:width"), p.file).toBe("1200");
    expect(meta(html, "og:image:height"), p.file).toBe("630");
    expect(meta(html, "twitter:card"), p.file).toBe("summary_large_image");
    expect(meta(html, "twitter:image"), p.file).toBe(image);
  }
});
