import { expect, test } from "@playwright/test";
import { isPhone } from "./map-helpers";

// Session 4.2b, ruling 1, as sessions 4.2d and 4.2e change it: `/` is the top bar and the map on
// `sea`. On the desktop project (1,280 px, the desktop layout) the bar is 52 px across the top, the
// layer rail 172 px wide at the left and the map fills the rest, with the legend card over it. On
// the phone project the map fills the screen under a 48 px bar, with the chips and the pill over it.
test("home page is the top bar and the map, filling the window on sea", async ({
  page,
}, info) => {
  await page.goto("/");
  // PHASES 5.2c, ruling 1: the home page's title.
  await expect(page).toHaveTitle(
    "OzCiv: Australia in 11,329 hexes, every number sourced",
  );
  const map = page.getByTestId("map");
  await expect(map).toHaveAttribute("data-ready", "true", { timeout: 15_000 });
  const box = await map.boundingBox();
  const size = page.viewportSize();
  const bar = await page.getByRole("banner").boundingBox();
  if (isPhone(info)) {
    expect(box).toEqual({
      x: 0,
      y: 0,
      width: size!.width,
      height: size!.height,
    });
    expect(bar).toEqual({ x: 0, y: 0, width: size!.width, height: 48 });
    await expect(page.getByTestId("chips")).toBeVisible();
    await expect(page.getByTestId("pill")).toBeVisible();
  } else {
    expect(box).toEqual({
      x: 172,
      y: 52,
      width: size!.width - 172,
      height: size!.height - 52,
    });
    expect(bar).toEqual({ x: 0, y: 0, width: size!.width, height: 52 });
    await expect(
      page.getByRole("radiogroup", { name: "Layers" }),
    ).toBeVisible();
    await expect(page.getByRole("region", { name: "Legend" })).toBeVisible();
  }
  await expect(page.getByRole("heading", { name: "OzCiv" })).toBeAttached();
  await expect(map).toHaveCSS("background-color", "rgb(15, 61, 74)");
  await expect(map).toHaveCSS("touch-action", "none");
  // The page itself does not scroll.
  expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBe(
    size!.height,
  );
});
