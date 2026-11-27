import { expect, test } from "@playwright/test";

test("home page renders the placeholder", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveTitle("OzCiv");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("OzCiv");
});
