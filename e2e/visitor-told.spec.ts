// Session 6.3a-1, acceptance rows 7 and 8, on the built site (PHASES §8, "What a visitor is told").
// Rows that set the window's size run on the desktop project only.
import { expect, test, type Page } from "@playwright/test";
import { bendsModel } from "../src/lib/receipts";
import { data, isPhone, mapRoot, openMap } from "./map-helpers";

const FEW =
  "So few people live here that each figure below describes a handful of them.";

async function openPath(page: Page, path: string) {
  await page.goto(path);
  // 15 s, as openMap: headless Chromium sometimes holds a page's first frame for about 4.9 s.
  await expect(mapRoot(page)).toHaveAttribute("data-ready", "true", {
    timeout: 15_000,
  });
}

async function boxOf(page: Page, selector: string) {
  const box = await page.locator(selector).first().boundingBox();
  if (!box) throw new Error(`no box for ${selector}`);
  return box;
}

test.describe("6.3a-1 row 7", () => {
  test("a region of five people shows the line between the badge's sentence and the yields", async ({
    page,
  }, info) => {
    test.skip(isPhone(info), "a row that sets the window's size");
    await page.setViewportSize({ width: 1440, height: 900 });
    await openPath(page, "/r/illawarra-catchment-reserve");
    const line = page.getByTestId("panel").getByTestId("few");
    await expect(line).toBeVisible();
    await expect(line).toHaveText(FEW);
    const badge = await boxOf(page, '[data-testid="badge"]');
    const few = await boxOf(page, '[data-testid="few"]');
    const strip = await boxOf(page, ".sheet-yields");
    expect(few.y).toBeGreaterThanOrEqual(badge.y + badge.height);
    expect(few.y + few.height).toBeLessThanOrEqual(strip.y);
  });

  test("Sydney Inner City has no such line", async ({ page }, info) => {
    test.skip(isPhone(info), "a row that sets the window's size");
    await page.setViewportSize({ width: 1440, height: 900 });
    await openPath(page, "/r/sydney-inner-city");
    await expect(page.getByTestId("panel").getByTestId("badge")).toBeVisible();
    await expect(page.getByTestId("few")).toHaveCount(0);
  });

  test("the drawer's second tab shows the nine sentences and the small regions' line", async ({
    page,
  }, info) => {
    test.skip(isPhone(info), "a row that sets the window's size");
    await page.setViewportSize({ width: 1440, height: 900 });
    await openMap(page, "?sources=bends");
    const shown = page.getByRole("tabpanel");
    const bends = bendsModel(data);
    expect(bends.sentences).toHaveLength(9);
    expect(bends.notAbout.few).not.toBeNull();
    await expect(shown.getByRole("listitem")).toHaveText(bends.sentences);
    await expect(
      shown.getByText(bends.notAbout.few!, { exact: true }),
    ).toBeVisible();
  });
});

test.describe("6.3a-1 row 8", () => {
  for (const path of ["/r/no-such-region", "/no-such-page"]) {
    test(`${path} answers 404 with the site's own page`, async ({ page }) => {
      const asked: string[] = [];
      page.on("request", (r) => asked.push(new URL(r.url()).pathname));
      const response = await page.goto(path);
      expect(response?.status()).toBe(404);
      await expect(page).toHaveTitle("Page not found | OzCiv");
      await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(
        "No such page",
      );
      const main = page.getByRole("main");
      await expect(main).toContainText("Nothing lives at this address.");
      await expect(main.getByRole("link")).toHaveCount(2);
      await expect(
        main.getByRole("link", { name: "Back to the map", exact: true }),
      ).toHaveAttribute("href", "/");
      await expect(
        main.getByRole("link", { name: "All regions", exact: true }),
      ).toHaveAttribute("href", "/regions");
      const bar = page.getByRole("banner");
      await expect(
        bar.getByRole("link", { name: "OzCiv, back to the map" }),
      ).toBeVisible();
      await expect(
        bar.getByRole("navigation", { name: "Pages" }),
      ).toBeVisible();
      await expect(page.locator("canvas")).toHaveCount(0);
      await page.waitForLoadState("networkidle");
      expect(asked.filter((p) => p.startsWith("/data/"))).toEqual([]);
    });
  }
});
