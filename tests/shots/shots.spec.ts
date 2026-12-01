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
