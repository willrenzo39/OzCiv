// The sixteen pictures (session 4.2e, ruling 7), one test each, written to reports/renderer/ as
// `<width>x<height>-<view>.png` at one device pixel per CSS pixel. Lay them beside design/mock.html
// at #view=national, #view=sydney and #view=insets.
import { expect, test } from "@playwright/test";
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
    await page.screenshot({ path: join(OUT, `${name}.png`) });
  });
}
