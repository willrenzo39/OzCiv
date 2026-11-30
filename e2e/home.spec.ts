import { expect, test } from "@playwright/test";

// Session 4.2b, ruling 1: `/` shows the map filling the window on `sea`, and nothing else.
test("home page is the map, filling the window on sea", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveTitle("OzCiv");
  const map = page.getByTestId("map");
  await expect(map).toHaveAttribute("data-ready", "true");
  const box = await map.boundingBox();
  const size = page.viewportSize();
  expect(box).toEqual({ x: 0, y: 0, width: size!.width, height: size!.height });
  await expect(map).toHaveCSS("background-color", "rgb(15, 61, 74)");
  await expect(map).toHaveCSS("touch-action", "none");
  expect(await page.locator("body").innerText()).toBe("");
  // The page itself does not scroll.
  expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBe(
    size!.height,
  );
});
