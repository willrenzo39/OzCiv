// Session 6.3a-3, acceptance row 7 (the built site's part): Christmas Island's panel shows no
// declared-disaster count, and /regions puts the four Other Territories last on that column both
// ways. The model's part (standings, the drawer's line) is src/lib/territories.test.ts.
import { expect, test, type Page } from "@playwright/test";
import { openMap } from "./map-helpers";

const FOUR = [
  "Christmas Island",
  "Cocos (Keeling) Islands",
  "Jervis Bay",
  "Norfolk Island",
];
const LABEL = "Declared disasters";

/** The column's cell texts, top to bottom. */
async function columnTexts(page: Page, label: string): Promise<string[]> {
  return page.evaluate((label) => {
    const ths = [...document.querySelectorAll("thead th")];
    const i = ths.findIndex(
      (th) =>
        th.querySelector("button")?.textContent?.replace(/[▲▼]/g, "").trim() ===
        label,
    );
    if (i < 0) throw new Error(`no column ${label}`);
    return [...document.querySelectorAll("tbody tr")].map(
      (tr) => tr.children[i]?.textContent?.trim() ?? "",
    );
  }, label);
}

test.describe("6.3a-3 row 7", () => {
  test("Christmas Island's panel: no data, not published, no parts", async ({
    page,
  }) => {
    await openMap(page, "?r=90101");
    const panel = page.getByTestId("panel");
    const declared = panel.locator('[data-metric="declared_disasters"]');
    await expect(declared).toContainText("no data");
    await expect(declared).toContainText("not published for this region");
    await expect(declared).not.toContainText("counted under both");
    await expect(declared.getByTestId("track")).toHaveCount(0);
    const hazard = panel
      .locator(".sheet-yields")
      .getByRole("button", { name: /^Hazard\b/ });
    await expect(hazard).toContainText("–");
    await expect(hazard).toContainText("no data");
  });

  test("/regions sorted by declared disasters puts the four last both ways", async ({
    page,
  }) => {
    await page.goto("/regions");
    await expect(page.getByTestId("regions-table")).toHaveAttribute(
      "data-ready",
      "true",
    );
    const sortBy = page.getByRole("button", { name: LABEL, exact: true });
    for (const way of ["first", "second"]) {
      await sortBy.click();
      const cells = await columnTexts(page, LABEL);
      expect(cells.slice(-4), way).toEqual(Array(4).fill("no data"));
      expect(cells.slice(0, -4), way).not.toContain("no data");
      const names = await columnTexts(page, "Region");
      expect([...names.slice(-4)].sort(), way).toEqual(FOUR);
    }
  });
});
