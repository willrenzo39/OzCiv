// Session 6.3a-6, acceptance rows 1 to 9 (PHASES §8, "What the site is, and the way back to the whole
// map"): the intro line, Whole map, and the wordmark as a link. Row 1 and row 9 read files and run
// once, on the desktop project; the others set the window's size, so they run on the desktop
// project only, at 390 by 844, 1,024 by 768 and 1,440 by 900. No row asserts a size that depends on
// the font (shared ruling 3): boxes are compared with each other, and the only sizes asserted are the
// press targets' minimums.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import {
  expect,
  test,
  type Locator,
  type Page,
  type TestInfo,
} from "@playwright/test";
import { isPhone, mapRoot, settle } from "./map-helpers";

const SENTENCE =
  "OzCiv is Australia drawn as a strategy-game map. Pick any region to see its real figures.";
const SYDNEY = "/r/sydney-inner-city";
const SYDNEY_CODE = "11703";
const BYRON_CODE = "11201";
const OUT = join(process.cwd(), "out");
const FAILED = "The map’s data could not be loaded.";

const SIZES = [
  { name: "390x844", width: 390, height: 844 },
  { name: "1024x768", width: 1024, height: 768 },
  { name: "1440x900", width: 1440, height: 900 },
];

const desktopOnly = (info: TestInfo) =>
  test.skip(isPhone(info), "reads files or sets the window's size");

type Box = { x: number; y: number; width: number; height: number };

const intro = (page: Page) => page.getByTestId("intro");
const wholeMap = (page: Page) => page.getByTestId("whole-map");
const field = (page: Page) =>
  page.getByRole("combobox", { name: "Search regions and places" });
const closePanel = (page: Page) =>
  page.getByRole("button", { name: "Close panel" });
const wordmark = (page: Page) =>
  page.getByRole("banner").getByRole("heading", { level: 1 }).getByRole("link");

async function open(page: Page, path: string) {
  await page.goto(path);
  // 15 s, as openMap: headless Chromium sometimes holds a page's first frame for about 4.9 s.
  await expect(mapRoot(page)).toHaveAttribute("data-ready", "true", {
    timeout: 15_000,
  });
}

/** The box of a shown element, or null when it is absent or hidden. */
async function shownBox(locator: Locator): Promise<Box | null> {
  if ((await locator.count()) === 0) return null;
  if (!(await locator.first().isVisible())) return null;
  return locator.first().boundingBox();
}

async function boxOf(locator: Locator): Promise<Box> {
  const box = await shownBox(locator);
  if (!box) throw new Error("no box");
  return box;
}

function overlaps(a: Box, b: Box): boolean {
  return (
    a.x < b.x + b.width &&
    b.x < a.x + a.width &&
    a.y < b.y + b.height &&
    b.y < a.y + a.height
  );
}

/** Asserts `box` overlaps none of the shown ones among `others`. */
async function overlapsNone(box: Box, others: Record<string, Locator>) {
  for (const [name, locator] of Object.entries(others)) {
    const other = await shownBox(locator);
    if (other) expect(overlaps(box, other), `overlaps ${name}`).toBe(false);
  }
}

/** The controls the column must not lie over. */
const furniture = (page: Page) => ({
  "the top bar": page.getByRole("banner"),
  "the chip row": page.getByTestId("chips"),
  "the pill": page.getByTestId("pill"),
  "the legend card": page.locator("#legend"),
  "the zoom buttons": page
    .getByRole("button", { name: "Zoom in" })
    .locator(".."),
});

const zoomCard = (page: Page) =>
  page.getByRole("button", { name: "Zoom in" }).locator("..");

/**
 * Amendment 1: the pill and the zoom buttons are where they are on `main`, by the placing numbers
 * that hold there (none depends on the font): the pill 10 px in from the map area's sides and 8 px
 * above its foot or the sheet's top under 900 px (the sheet's arrangement: the rows' 390 by 844 has
 * no sideways window); 14 px
 * in and up, ending 62 px short (466 px with the panel) from 900 px, hidden from 1,280 px; the zoom
 * card 38 by 72 px, 14 px from the foot and the right (418 px with the panel) from 900 px.
 */
async function expectFurnitureAsOnMain(
  page: Page,
  width: number,
  panel: boolean,
) {
  const area = await boxOf(mapRoot(page));
  const right = area.x + area.width;
  const foot = area.y + area.height;
  const near = (a: number, b: number) =>
    expect(Math.abs(a - b)).toBeLessThanOrEqual(0.5);
  const pill = await shownBox(page.getByTestId("pill"));
  if (width < 900) {
    const sheet = panel ? await boxOf(page.getByTestId("panel")) : null;
    near(pill!.x, area.x + 10);
    near(pill!.x + pill!.width, right - 10);
    near(pill!.y + pill!.height, (sheet ? sheet.y : foot) - 8);
    return;
  }
  if (width < 1280) {
    near(pill!.x, area.x + 14);
    near(pill!.x + pill!.width, right - (panel ? 466 : 62));
    near(pill!.y + pill!.height, foot - 14);
  } else expect(pill).toBeNull();
  const zoom = await boxOf(zoomCard(page));
  near(zoom.width, 38);
  near(zoom.height, 72);
  near(zoom.x + zoom.width, right - (panel ? 418 : 14));
  near(zoom.y + zoom.height, foot - 14);
}

async function chooseByron(page: Page) {
  await field(page).fill("Byron");
  await expect(page.getByRole("option")).toHaveCount(1);
  await field(page).press("Enter");
  await expect(mapRoot(page)).toHaveAttribute("data-selected", BYRON_CODE);
}

async function closeThePanel(page: Page) {
  await closePanel(page).click();
  await expect(page.getByTestId("panel")).toHaveCount(0);
}

/** Row 2's steps, from a fresh `/`. */
async function rowTwoSteps(page: Page) {
  await open(page, "/");
  await expect(intro(page)).toBeVisible();
  await intro(page).getByRole("button", { name: "Close introduction" }).click();
  await expect(intro(page)).toHaveCount(0);
  await chooseByron(page);
  await closeThePanel(page);
  await expect(intro(page)).toHaveCount(0);
  await page.reload();
  await expect(mapRoot(page)).toHaveAttribute("data-ready", "true", {
    timeout: 15_000,
  });
  await expect(intro(page)).toBeVisible();
}

/** Row 3's steps on a region page. */
async function rowThreeSteps(page: Page) {
  await open(page, SYDNEY);
  await expect(intro(page)).toHaveCount(0);
  await closeThePanel(page);
  await expect(intro(page)).toBeVisible();
  await chooseByron(page);
  await expect(intro(page)).toHaveCount(0);
  await closeThePanel(page);
  await expect(intro(page)).toHaveCount(0);
}

/** Row 6's end state: the whole map, no page loaded. */
async function expectWholeMap(page: Page, layer: string) {
  await settle(page);
  await expect(page.getByTestId("panel")).toHaveCount(0);
  await expect(mapRoot(page)).toHaveAttribute("data-selected", "");
  await expect(mapRoot(page)).toHaveAttribute("data-compare", "");
  const url = new URL(page.url());
  expect(url.pathname).toBe("/");
  expect(url.searchParams.has("r")).toBe(false);
  expect(url.searchParams.has("vs")).toBe(false);
  expect(url.searchParams.has("v")).toBe(false);
  expect(url.searchParams.get("layer")).toBe(layer);
  await expect(mapRoot(page)).toHaveAttribute("data-layer", layer);
  await expect(wholeMap(page)).toHaveCount(0);
  await expect(mapRoot(page)).toBeFocused();
  expect(
    await page.evaluate(
      () => (window as unknown as { __mark?: number }).__mark,
    ),
  ).toBe(1);
}

const mark = (page: Page) =>
  page.evaluate(() => {
    (window as unknown as { __mark: number }).__mark = 1;
  });

/** The text a reader sees in a piece of HTML: no scripts, no tags, spaces collapsed. */
function visibleText(html: string): string {
  return html
    .replace(/<script\b[\s\S]*?<\/script>/g, "")
    .replace(/<style\b[\s\S]*?<\/style>/g, "")
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .replace(/ ([.,])/g, "$1")
    .trim();
}

function bodyOf(file: string): string {
  const html = readFileSync(join(OUT, file), "utf8");
  return html.replace(/<head\b[\s\S]*?<\/head>/, "");
}

const count = (text: string, part: string) => text.split(part).length - 1;

test.describe("6.3a-6 row 1", () => {
  test("the built pages hold the line and the control as ruled", async ({}, info) => {
    desktopOnly(info);
    const home = bodyOf("index.html");
    expect(count(visibleText(home), SENTENCE)).toBe(1);
    const at = home.indexOf('data-testid="intro"');
    expect(at).toBeGreaterThan(-1);
    expect(visibleText(home.slice(0, at))).not.toContain("strategy-game map");
    expect(visibleText(home.slice(at))).toContain(SENTENCE);
    expect(home).not.toContain('data-testid="whole-map"');

    const region = bodyOf("r/sydney-inner-city.html");
    expect(region).not.toContain('data-testid="intro"');
    expect(count(region, 'data-testid="whole-map"')).toBe(1);
    const link = region.match(
      /<a\b([^>]*data-testid="whole-map"[^>]*)>([\s\S]*?)<\/a>/,
    );
    expect(link).not.toBeNull();
    expect(link![1]).toMatch(/\bhref="\/"/);
    expect(visibleText(link![2])).toBe("Whole map");

    for (const file of ["about.html", "regions.html", "404.html"]) {
      const body = bodyOf(file);
      expect(body, file).not.toContain('data-testid="intro"');
      expect(body, file).not.toContain('data-testid="whole-map"');
    }
  });
});

for (const size of SIZES) {
  test.describe(`at ${size.name}`, () => {
    test.beforeEach(async ({ page }, info) => {
      desktopOnly(info);
      await page.setViewportSize({ width: size.width, height: size.height });
    });

    test(`6.3a-6 row 2: the line on / (${size.name})`, async ({ page }) => {
      await open(page, "/");
      await expect(intro(page)).toBeVisible();
      await expect(intro(page).locator("p")).toHaveText(SENTENCE);
      const box = await boxOf(intro(page));
      const area = await boxOf(mapRoot(page));
      expect(box.x).toBeGreaterThanOrEqual(area.x);
      expect(box.y).toBeGreaterThanOrEqual(area.y);
      expect(box.x + box.width).toBeLessThanOrEqual(area.x + area.width);
      expect(box.y + box.height).toBeLessThanOrEqual(area.y + area.height);
      await overlapsNone(box, furniture(page));
      const close = intro(page).getByRole("button", {
        name: "Close introduction",
      });
      const target = await boxOf(close);
      expect(target.width).toBeGreaterThanOrEqual(36);
      expect(target.height).toBeGreaterThanOrEqual(36);
      await close.click();
      await expect(intro(page)).toHaveCount(0);
      await expect(mapRoot(page)).toBeFocused();
      await chooseByron(page);
      await closeThePanel(page);
      await expect(intro(page)).toHaveCount(0);
      await page.reload();
      await expect(mapRoot(page)).toHaveAttribute("data-ready", "true", {
        timeout: 15_000,
      });
      await expect(intro(page)).toBeVisible();
    });

    test(`6.3a-6 row 3: a selection puts it away (${size.name})`, async ({
      page,
    }) => {
      await open(page, "/");
      await expect(intro(page)).toBeVisible();
      await chooseByron(page);
      await expect(intro(page)).toHaveCount(0);
      await closeThePanel(page);
      await expect(intro(page)).toHaveCount(0);
      await rowThreeSteps(page);
    });

    test(`6.3a-6 row 3: a selection beside the open panel leaves it (${size.name})`, async ({
      page,
    }) => {
      // Ruling 3: only a selection made while the line shows puts it away.
      await open(page, SYDNEY);
      await chooseByron(page);
      await closeThePanel(page);
      await expect(intro(page)).toBeVisible();
    });

    test(`6.3a-6 row 4: nothing is stored (${size.name})`, async ({ page }) => {
      await rowTwoSteps(page);
      await rowThreeSteps(page);
      const stored = await page.evaluate(() => ({
        local: window.localStorage.length,
        session: window.sessionStorage.length,
        cookie: document.cookie,
      }));
      expect(stored).toEqual({ local: 0, session: 0, cookie: "" });
    });

    test(`6.3a-6 row 5: when Whole map shows (${size.name})`, async ({
      page,
    }) => {
      await open(page, "/");
      await expect(wholeMap(page)).toHaveCount(0);
      await page.keyboard.press("+");
      await settle(page);
      await expect
        .poll(() => new URL(page.url()).searchParams.has("v"))
        .toBe(true);
      await expect(wholeMap(page)).toBeVisible();
      // Amendment 1, A3: its box overlaps none of the line, the top bar, the chip row, the pill,
      // the zoom buttons or the panel.
      const avoid = () => ({
        "the line": intro(page),
        "the top bar": page.getByRole("banner"),
        "the chip row": page.getByTestId("chips"),
        "the pill": page.getByTestId("pill"),
        "the zoom buttons": zoomCard(page),
        "the panel": page.getByTestId("panel"),
      });
      await overlapsNone(await boxOf(wholeMap(page)), avoid());

      await open(page, SYDNEY);
      await expect(wholeMap(page)).toBeVisible();
      const box = await boxOf(wholeMap(page));
      expect(box.height).toBeGreaterThanOrEqual(36);
      await overlapsNone(box, avoid());
    });

    test(`6.3a-6 row 10: where Whole map sits (${size.name})`, async ({
      page,
    }) => {
      const phone = size.width < 900;
      /** The control's box against the zoom card's (from 900 px) or the pill's (under). */
      const expectPlaced = async (panel: boolean) => {
        await settle(page);
        const control = await boxOf(wholeMap(page));
        const anchor = await boxOf(
          phone ? page.getByTestId("pill") : zoomCard(page),
        );
        expect(
          Math.abs(control.x + control.width - (anchor.x + anchor.width)),
        ).toBeLessThanOrEqual(1);
        expect(
          Math.abs(control.y + control.height - (anchor.y - 8)),
        ).toBeLessThanOrEqual(1);
        await expectFurnitureAsOnMain(page, size.width, panel);
      };

      await open(page, SYDNEY);
      await expect(page.getByTestId("panel")).toBeVisible();
      await expectPlaced(true);
      await closeThePanel(page);
      await expect(wholeMap(page)).toBeVisible();
      await expectPlaced(false);
      if (!phone) return;

      // The pill's legend card open (panel closed): hidden; shown again when it closes.
      const strip = page
        .getByTestId("pill")
        .getByRole("button", { name: "Legend", exact: true });
      await strip.click();
      await expect(page.locator("#legend")).toBeVisible();
      await expect(wholeMap(page)).toBeHidden();
      await strip.click();
      await expect(page.locator("#legend")).toBeHidden();
      await expect(wholeMap(page)).toBeVisible();

      // The sheet at full height: hidden.
      await open(page, SYDNEY);
      await page
        .getByRole("button", { name: "Resize panel", exact: true })
        .focus();
      await page.keyboard.press("ArrowUp");
      await expect(page.getByTestId("panel")).toHaveAttribute(
        "data-sheet",
        "full",
      );
      await settle(page);
      await expect(wholeMap(page)).toBeHidden();

      // Not visible before the pill is; its box the same half a second after it first shows.
      let release: () => void = () => {};
      const held = new Promise<void>((r) => (release = r));
      await page.route(/\/data\/first\.v1\.json$/, async (route) => {
        await held;
        await route.continue();
      });
      await page.goto(SYDNEY);
      await expect(page.getByTestId("panel")).toBeVisible();
      await expect(page.getByTestId("pill")).toHaveCount(0);
      await expect(wholeMap(page)).toHaveCount(1);
      await expect(wholeMap(page)).toBeHidden();
      release();
      await expect(page.getByTestId("pill")).toBeVisible();
      await expect(wholeMap(page)).toBeVisible();
      const first = await boxOf(wholeMap(page));
      await page.waitForTimeout(500);
      expect(await boxOf(wholeMap(page))).toEqual(first);
    });

    test(`6.3a-6 row 6: the press (${size.name})`, async ({ page }) => {
      await open(page, `${SYDNEY}?layer=gold`);
      await expect(mapRoot(page)).toHaveAttribute("data-selected", SYDNEY_CODE);
      await mark(page);
      await wholeMap(page).click();
      await expectWholeMap(page, "gold");

      await open(page, `${SYDNEY}?layer=gold&vs=${BYRON_CODE}`);
      await expect(mapRoot(page)).toHaveAttribute("data-compare", BYRON_CODE);
      await mark(page);
      await wholeMap(page).click();
      await expectWholeMap(page, "gold");
    });

    test(`6.3a-6 row 6: the press under reduced motion (${size.name})`, async ({
      page,
    }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await open(page, `${SYDNEY}?layer=gold`);
      await mark(page);
      await wholeMap(page).click();
      await expectWholeMap(page, "gold");
    });

    test(`6.3a-6 row 7: the wordmark (${size.name})`, async ({ page }) => {
      for (const path of ["/", SYDNEY]) {
        await open(page, path);
        await expect(wordmark(page)).toHaveCount(1);
        await expect(wordmark(page)).toHaveAccessibleName("OzCiv");
        await expect(wordmark(page)).toHaveAttribute("href", "/");
        if (size.width === 390) {
          const box = await boxOf(wordmark(page));
          expect(box.width).toBeGreaterThanOrEqual(40);
          expect(box.height).toBeGreaterThanOrEqual(40);
          expect(overlaps(box, await boxOf(field(page)))).toBe(false);
        }
      }

      await open(page, `${SYDNEY}?layer=gold`);
      await mark(page);
      await wordmark(page).click();
      await expectWholeMap(page, "gold");

      await open(page, "/");
      await settle(page);
      const before = {
        url: page.url(),
        view: await mapRoot(page).evaluate((el) => {
          const d = (el as HTMLElement).dataset;
          return [d.s, d.cx, d.cy];
        }),
      };
      await mark(page);
      await wordmark(page).click();
      await settle(page);
      expect(page.url()).toBe(before.url);
      expect(
        await mapRoot(page).evaluate((el) => {
          const d = (el as HTMLElement).dataset;
          return [d.s, d.cx, d.cy];
        }),
      ).toEqual(before.view);
      await expect(mapRoot(page)).toHaveAttribute("data-selected", "");
      await expect(intro(page)).toBeVisible();
      await expect(wholeMap(page)).toHaveCount(0);
      expect(
        await page.evaluate(
          () => (window as unknown as { __mark?: number }).__mark,
        ),
      ).toBe(1);
    });

    test(`6.3a-6 row 8: the failed page (${size.name})`, async ({ page }) => {
      await page.route(/\/data\/hexes\.v1\.json$/, (route) => route.abort());
      for (const path of ["/", SYDNEY]) {
        await page.goto(path);
        await expect(mapRoot(page)).toContainText(FAILED);
        await expect(intro(page)).toHaveCount(0);
        await expect(wholeMap(page)).toHaveCount(0);
      }
    });

    test(`6.3a-6 row 8: the keys (${size.name})`, async ({ page }) => {
      const tabTo = async (target: Locator) => {
        for (let i = 0; i < 60; i++) {
          await page.keyboard.press("Tab");
          if (await target.evaluate((el) => el === document.activeElement))
            return;
        }
        throw new Error("not reached by Tab");
      };

      await open(page, SYDNEY);
      await tabTo(wholeMap(page));
      await page.keyboard.press("Enter");
      await settle(page);
      await expect(mapRoot(page)).toHaveAttribute("data-selected", "");
      expect(new URL(page.url()).pathname).toBe("/");
      await expect(wholeMap(page)).toHaveCount(0);

      await open(page, "/");
      const close = intro(page).getByRole("button", {
        name: "Close introduction",
      });
      await tabTo(close);
      await page.keyboard.press("Enter");
      await expect(intro(page)).toHaveCount(0);
      await expect(mapRoot(page)).toBeFocused();
    });
  });
}

test.describe("6.3a-6 row 9", () => {
  test("DESIGN.md and GLOSSARY.md hold ruling 6's words", async ({}, info) => {
    desktopOnly(info);
    const design = readFileSync(join(process.cwd(), "docs/DESIGN.md"), "utf8");
    const glossary = readFileSync(
      join(process.cwd(), "docs/GLOSSARY.md"),
      "utf8",
    );
    for (const words of [
      "The intro line: a card at the map's top left, in every layout, holding one sentence that says what OzCiv is and what to do, and a close button. It shows while no region is selected, until the visitor closes it or selects a region, and comes back when the page is next loaded. Nothing is stored in the browser.",
      // Amendment 1, A2.
      "Whole map: a link at the map's bottom right, above the zoom buttons, or above the pill where there are none, shown whenever the address names a region or a view. It clears the selection and flies to the national view.",
      "On the map itself the wordmark is the way back to the whole map (2026-12-06, PHASES 6.3a-6).",
    ])
      expect(design).toContain(words);
    expect(count(design, "(added 2026-12-06, PHASES 6.3a-6)")).toBe(2);
    for (const words of [
      "**Intro line**:",
      "The one sentence over the map that says what OzCiv is and what to do. It shows while no region is selected, until the visitor puts it away.",
      "_Avoid_: welcome, onboarding, banner (a banner is a region's name on the map)",
      "**Whole map**:",
      "The control over the map that clears the selection and flies to the national view. The wordmark does the same.",
      "_Avoid_: home button, reset",
    ])
      expect(glossary).toContain(words);
    expect(glossary.indexOf("**Intro line**")).toBeGreaterThan(
      glossary.indexOf("**On-map note**"),
    );
  });
});
