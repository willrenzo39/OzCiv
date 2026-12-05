// The sixteen pictures (session 4.2e, ruling 7), one test each, written to reports/renderer/ as
// `<width>x<height>-<view>.png` at one device pixel per CSS pixel. Lay them beside design/mock.html
// at #view=national, #view=sydney and #view=insets.
import { expect, test, type Locator, type Page } from "@playwright/test";
import { copyFileSync, existsSync } from "node:fs";
import { join } from "node:path";

const OUT = join(__dirname, "..", "..", "reports", "renderer");

type Shot = { width: number; height: number; view: string; query: string };

const SIZES = [
  [1440, 900],
  [1024, 768],
  [390, 844],
] as const;

const SHOTS: Shot[] = [
  ...SIZES.flatMap(([width, height]) => [
    { width, height, view: "national", query: "" },
    { width, height, view: "sydney", query: "?r=11703" },
    {
      width,
      height,
      view: "insets",
      query: `?v=-63.20,60.20,${width === 390 ? "15.00" : "27.00"}`,
    },
    { width, height, view: "gold", query: "?layer=gold" },
  ]),
  ...[899, 900, 1279, 1280].map((width) => ({
    width,
    height: 800,
    view: "national",
    query: "",
  })),
];

// Session 5.1b, ruling 12: five pictures of the panel, in reports/panel/, taken once `rise` has
// finished. "-money" is scrolled to the Money group with the household-income row's note open.
const PANEL_OUT = join(__dirname, "..", "..", "reports", "panel");

type PanelShot = {
  name: string;
  width: number;
  height: number;
  query: string;
  group?: string;
  open?: string;
};

const PANEL_SHOTS: PanelShot[] = [
  ...SIZES.slice(0, 2).flatMap(([width, height]) => [
    { name: `${width}x${height}-sydney`, width, height, query: "?r=11703" },
    {
      name: `${width}x${height}-sydney-money`,
      width,
      height,
      query: "?r=11703",
      group: "Money",
      open: "median_household_income_weekly",
    },
  ]),
  {
    name: "1440x900-christmas-housing",
    width: 1440,
    height: 900,
    query: "?r=90101",
    group: "Housing",
  },
];

// Session 5.1c, ruling 12: four more, at 390 × 844 on `/?r=11703` the sheet at the peek, at half,
// and at full scrolled to the Money group; at 888 × 378 (a phone held sideways) the panel as it opens.
type SheetShot = {
  name: string;
  width: number;
  height: number;
  /** How many presses of the grabber from half: one gives full, two the peek. */
  presses: number;
  group?: string;
};

const SHEET_SHOTS: SheetShot[] = [
  { name: "390x844-sydney-peek", width: 390, height: 844, presses: 2 },
  { name: "390x844-sydney-half", width: 390, height: 844, presses: 0 },
  {
    name: "390x844-sydney-full-money",
    width: 390,
    height: 844,
    presses: 1,
    group: "Money",
  },
  { name: "888x378-sydney", width: 888, height: 378, presses: 0 },
];

// A browser keeps what it drew earlier in a load, and how it drew an edge that falls between two
// pixels then depends on the order things happened in (PHASES 6.1d, ruling 12). Asking it for its
// layers makes it draw the finished page again and changes nothing in the page, so a picture
// depends on the page alone. If a later Chromium no longer redraws when asked, `npm run shots`
// writes changed pictures at the top bar's edges and the panel's dotted rules: that is the sign.
async function drawnAfresh(page: Page) {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("LayerTree.enable");
  await page.evaluate(
    () =>
      new Promise<void>((done) =>
        requestAnimationFrame(() => requestAnimationFrame(() => done())),
      ),
  );
  await cdp.send("LayerTree.disable");
  await cdp.detach();
  await page.waitForTimeout(300);
}

/**
 * Waits for the panel's animations to finish (6.1b, ruling 8). A section is 8 px low while `rise`
 * runs, so a scroll worked out from its heading's box during it lands that much short; on a busy PC
 * it did. One that never ends (infinite iterations) is not waited for, so the wait cannot hang; one
 * cancelled while waited for counts as finished.
 */
async function animationsDone(panel: Locator) {
  await panel.evaluate(async (el) => {
    await Promise.all(
      el
        .getAnimations({ subtree: true })
        .filter((a) => Number.isFinite(a.effect?.getComputedTiming().endTime))
        .map((a) => a.finished.catch(() => undefined)),
    );
  });
}

for (const shot of SHEET_SHOTS) {
  test(`panel ${shot.name}`, async ({ page }) => {
    await page.setViewportSize({ width: shot.width, height: shot.height });
    await page.goto("/?r=11703");
    await expect(page.getByTestId("map")).toHaveAttribute("data-ready", "true");
    const panel = page.getByTestId("panel");
    await expect(panel).toBeVisible();
    for (let i = 0; i < shot.presses; i++) {
      await page.getByRole("button", { name: "Resize panel" }).click();
      await page.waitForTimeout(400);
    }
    if (shot.group) {
      await animationsDone(panel);
      const heading = panel.getByRole("heading", {
        level: 3,
        name: shot.group,
        exact: true,
      });
      await heading.evaluate((h) => {
        const body = h.closest<HTMLElement>("[data-testid=panel-body]")!;
        body.scrollTop +=
          h.getBoundingClientRect().top - body.getBoundingClientRect().top - 12;
      });
    }
    // Past the sheet's move, `rise`, any pan that keeps the tile in view, and the names.
    await page.waitForTimeout(900);
    await drawnAfresh(page);
    await page.screenshot({ path: join(PANEL_OUT, `${shot.name}.png`) });
  });
}

for (const shot of PANEL_SHOTS) {
  test(`panel ${shot.name}`, async ({ page }) => {
    await page.setViewportSize({ width: shot.width, height: shot.height });
    await page.goto(`/${shot.query}`);
    await expect(page.getByTestId("map")).toHaveAttribute("data-ready", "true");
    const panel = page.getByTestId("panel");
    await expect(panel).toBeVisible();
    if (shot.open)
      await panel
        .locator(`[data-metric="${shot.open}"]`)
        .getByRole("button")
        .click();
    if (shot.group) {
      await animationsDone(panel);
      const heading = panel.getByRole("heading", {
        level: 3,
        name: shot.group,
        exact: true,
      });
      await heading.evaluate((h) => {
        const body = h.closest<HTMLElement>("[data-testid=panel-body]")!;
        body.scrollTop +=
          h.getBoundingClientRect().top - body.getBoundingClientRect().top - 12;
      });
    }
    // Past `rise` (280 ms after a 120 ms delay) and the first draw's names.
    await page.waitForTimeout(700);
    await drawnAfresh(page);
    await page.screenshot({ path: join(PANEL_OUT, `${shot.name}.png`) });
  });
}

for (const shot of SHOTS) {
  const name = `${shot.width}x${shot.height}-${shot.view}`;
  test(name, async ({ page }) => {
    await page.setViewportSize({ width: shot.width, height: shot.height });
    await page.goto(`/${shot.query}`);
    await expect(page.getByTestId("map")).toHaveAttribute("data-ready", "true");
    // Past the first draw's names and any cross-fade.
    await page.waitForTimeout(500);
    await drawnAfresh(page);
    await page.screenshot({ path: join(OUT, `${name}.png`) });
  });
}

// Session 5.1d, ruling 11: three more, the search list open on "syd" at the three sizes, on `/`.
for (const [width, height] of SIZES) {
  test(`panel ${width}x${height}-search-syd`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto("/");
    await expect(page.getByTestId("map")).toHaveAttribute("data-ready", "true");
    await page
      .getByRole("combobox", { name: "Search regions and places" })
      .fill("syd");
    await expect(page.getByRole("option")).toHaveCount(4);
    await page.waitForTimeout(500);
    await drawnAfresh(page);
    await page.screenshot({
      path: join(PANEL_OUT, `${width}x${height}-search-syd.png`),
    });
  });
}

// Session 5.2a, ruling 8: four more, each tab of the Receipts drawer at 1,440 × 900 and at 390 × 844,
// opened from the address.
for (const [width, height] of [SIZES[0], SIZES[2]]) {
  for (const tab of ["sources", "bends"] as const) {
    test(`panel ${width}x${height}-${tab}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await page.goto(`/?sources=${tab === "sources" ? "1" : "bends"}`);
      await expect(page.getByTestId("map")).toHaveAttribute(
        "data-ready",
        "true",
      );
      await expect(page.getByTestId("receipts")).toHaveAttribute(
        "data-tab",
        tab,
      );
      // Past the first draw's names.
      await page.waitForTimeout(500);
      await drawnAfresh(page);
      await page.screenshot({
        path: join(PANEL_OUT, `${width}x${height}-${tab}.png`),
      });
    });
  }
}

// Session 5.1e, ruling 8: five more, `/?r=11703&vs=20604` at the three sizes and at 888 × 378 (a
// phone held sideways), and at 1,440 × 900 the picking notice on `/?r=11703`.
const COMPARE_SHOTS = [
  ...SIZES.map(([width, height]) => ({ width, height, picking: false })),
  { width: 888, height: 378, picking: false },
  { width: 1440, height: 900, picking: true },
];

for (const { width, height, picking } of COMPARE_SHOTS) {
  const name = `${width}x${height}-${picking ? "picking" : "compare"}`;
  test(`panel ${name}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto(picking ? "/?r=11703" : "/?r=11703&vs=20604");
    await expect(page.getByTestId("map")).toHaveAttribute("data-ready", "true");
    await expect(page.getByTestId("panel")).toBeVisible();
    if (picking) {
      await page.waitForTimeout(700);
      await page.keyboard.press("c");
      await expect(page.getByTestId("picking-notice")).toBeVisible();
    }
    // Past the sheet's rise, `rise`, any pan that keeps a tile in view, and the names.
    await page.waitForTimeout(900);
    await drawnAfresh(page);
    await page.screenshot({ path: join(PANEL_OUT, `${name}.png`) });
  });
}

// Session 5.2b, ruling 6: five more, About and All regions at 1,440 × 900 and at 390 × 844, and the
// open menu at 390 × 844.
for (const [width, height] of [SIZES[0], SIZES[2]]) {
  for (const page of ["about", "regions"] as const) {
    test(`panel ${width}x${height}-${page}`, async ({ page: tab }) => {
      await tab.setViewportSize({ width, height });
      await tab.goto(`/${page}`);
      await expect(tab.getByRole("heading", { level: 1 })).toBeVisible();
      await tab.waitForTimeout(300);
      await drawnAfresh(tab);
      await tab.screenshot({
        path: join(PANEL_OUT, `${width}x${height}-${page}.png`),
      });
    });
  }
}

test("panel 390x844-menu", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await expect(page.getByTestId("map")).toHaveAttribute("data-ready", "true");
  await page.getByRole("button", { name: "Menu", exact: true }).click();
  await expect(page.getByTestId("menu")).toBeVisible();
  // Past the first draw's names.
  await page.waitForTimeout(500);
  await drawnAfresh(page);
  await page.screenshot({ path: join(PANEL_OUT, "390x844-menu.png") });
});

// Session 5.2c, ruling 11: six more, copies of share images from the build: five region cards
// (the longest name; an inset region with "no data"; Buderim, whose city's note takes two lines) and
// the home card, as `1200x630-card-<name>`.
const CARDS = [
  ["sydney-inner-city", "share/sydney-inner-city/card.png"],
  ["east-pilbara", "share/east-pilbara/card.png"],
  [
    "augusta-margaret-river-busselton",
    "share/augusta-margaret-river-busselton/card.png",
  ],
  ["christmas-island", "share/christmas-island/card.png"],
  ["buderim", "share/buderim/card.png"],
  ["home", "share-card.png"],
] as const;

for (const [name, file] of CARDS) {
  test(`panel 1200x630-card-${name}`, () => {
    const from = join(__dirname, "..", "..", "out", file);
    expect(existsSync(from), `${from}: run npm run build first`).toBe(true);
    copyFileSync(from, join(PANEL_OUT, `1200x630-card-${name}.png`));
  });
}
