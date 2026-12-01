import { expect, test } from "@playwright/test";

// Session 4.2b, ruling 1, as session 4.2d changes it: `/` is the layer rail, 172 px wide at the
// left, and the map filling the rest of the window on `sea`, with the legend card over it. Until
// 4.2e this desktop layout is shown at every width.
test("home page is the layer rail and the map, filling the window on sea", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page).toHaveTitle("OzCiv");
  const map = page.getByTestId("map");
  await expect(map).toHaveAttribute("data-ready", "true");
  const box = await map.boundingBox();
  const size = page.viewportSize();
  expect(box).toEqual({
    x: 172,
    y: 0,
    width: size!.width - 172,
    height: size!.height,
  });
  await expect(map).toHaveCSS("background-color", "rgb(15, 61, 74)");
  await expect(map).toHaveCSS("touch-action", "none");
  await expect(page.getByRole("radiogroup", { name: "Layers" })).toBeVisible();
  await expect(page.getByRole("region", { name: "Legend" })).toBeVisible();
  // The page itself does not scroll.
  expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBe(
    size!.height,
  );
});
