// Session 5.3a's acceptance rows 2 to 10, on the built site: a period and a source wherever a figure
// is shown (PHASES 5.3a). Every row runs on the desktop project at 1,440 × 900 unless it says
// otherwise; row 9 runs on the phone project.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, test, type Locator, type Page } from "@playwright/test";
import { isPhone, mapRoot, openMap } from "./map-helpers";

const panel = (page: Page) => page.getByTestId("panel");
const badge = (page: Page) => panel(page).getByTestId("badge");
const badgeNote = (page: Page) => panel(page).getByTestId("badge-note");
const yieldNote = (page: Page) => panel(page).getByTestId("yield-note");
// Inside the strip: the badge is a button too, and "Science Campus" begins with a yield's name.
const yieldButton = (page: Page, name: string) =>
  panel(page)
    .locator(".sheet-yields")
    .getByRole("button", { name: new RegExp(`^${name}\\b`) });
const why = (page: Page) => panel(page).locator("details");

/** Past `rise` and the sheet's move. */
const SETTLED = 700;

const readJson = (name: string) =>
  JSON.parse(
    readFileSync(join(process.cwd(), "public", "data", name), "utf8"),
  ) as Record<string, unknown>;
const sources = (
  readJson("sources.v1.json") as {
    sources: { id: string; publisher: string }[];
  }
).sources;
const metrics = (
  readJson("national.v1.json") as {
    metrics: { id: string; label: string; period: string }[];
  }
).metrics;
const yieldDefs = (
  readJson("yields.v1.json") as { yields: { id: string; quantity: string }[] }
).yields;
const publishers = [...new Set(sources.map((s) => s.publisher))];
const figureLines = new Set(metrics.map((m) => `${m.label}, ${m.period}.`));

const SYDNEY_BADGE_LINES = [
  "Financial and insurance services share of local jobs, August 2021.",
  "Financial and insurance services jobs, as a multiple of the national share, August 2021.",
  "Local jobs for each employed resident, August 2021.",
  "Australian Bureau of Statistics: Census of Population and Housing 2021, Working Population Profile. Terms: CC BY 4.0.",
  "Australian Bureau of Statistics: Census of Population and Housing 2021, General Community Profile. Terms: CC BY 4.0.",
  "Open in Data & Sources",
];
const WONDERS_LINE =
  "The list of wonders is OzCiv's, November 2026, with coordinates from Wikidata. Where people live: Australian Bureau of Statistics, Regional Population, 2024–25.";
const TRUE_AREA_LINE =
  "True area: Australian Bureau of Statistics, Statistical Area Level 3 allocation file, 2021.";
const INSET_LINE = "The distance is OzCiv's own estimate.";

/** Whether `a` lies wholly above `b` on the page. */
async function above(a: Locator, b: Locator): Promise<boolean> {
  const ab = (await a.boundingBox())!;
  const bb = (await b.boundingBox())!;
  return ab.y + ab.height <= bb.y + 0.5;
}

/** A note's lines: the text of each of its paragraphs, in order. */
async function linesOf(note: Locator): Promise<string[]> {
  return note
    .locator("p")
    .evaluateAll((ps) => ps.map((p) => (p.textContent ?? "").trim()));
}

async function isBold(el: Locator): Promise<boolean> {
  const weight = await el.evaluate((e) => getComputedStyle(e).fontWeight);
  return Number(weight) >= 600;
}

async function open(page: Page, query: string) {
  await openMap(page, query);
  await page.waitForTimeout(SETTLED);
}

test.describe("on the desktop", () => {
  test.beforeEach(async ({ page }, info) => {
    test.skip(isPhone(info), "a row that sets the window's size");
    await page.setViewportSize({ width: 1440, height: 900 });
  });

  test("acceptance row 2: a yield's note begins with its figure line", async ({
    page,
  }) => {
    await open(page, "?r=11703");
    await yieldButton(page, "Gold").click();
    const note = yieldNote(page);
    const first = note.locator("p").first();
    await expect(first).toHaveText(
      "Median weekly household income, August 2021.",
    );
    expect(await isBold(first)).toBe(true);
    const source = note.getByText(
      "Australian Bureau of Statistics: Census of Population and Housing 2021, General Community Profile. Terms: CC BY 4.0.",
      { exact: true },
    );
    await expect(source).toBeVisible();
    expect(await isBold(source)).toBe(false);
    const a = (await first.boundingBox())!;
    const b = (await source.boundingBox())!;
    expect(a.y + a.height).toBeLessThanOrEqual(b.y + 0.5);

    await yieldButton(page, "Food").click();
    await expect(note.locator("p").first()).toHaveText(
      "Agriculture, forestry and fishing share of local jobs, August 2021.",
    );
  });

  test("acceptance row 3: the badge's note", async ({ page }) => {
    await open(page, "?r=11703");
    const button = badge(page);
    await expect(button).toHaveAttribute("aria-expanded", "false");
    await expect(badgeNote(page)).toHaveCount(0);

    await button.click();
    await expect(button).toHaveAttribute("aria-expanded", "true");
    const note = badgeNote(page);
    await expect(note).toBeVisible();
    await expect(button).toHaveAttribute(
      "aria-controls",
      (await note.getAttribute("id"))!,
    );
    expect(await linesOf(note)).toEqual(SYDNEY_BADGE_LINES);
    // Between the badge block and "Why this badge".
    const bb = (await button.boundingBox())!;
    const nb = (await note.boundingBox())!;
    const wb = (await why(page).boundingBox())!;
    expect(bb.y + bb.height).toBeLessThanOrEqual(nb.y + 0.5);
    expect(nb.y + nb.height).toBeLessThanOrEqual(wb.y + 0.5);

    await button.click();
    await expect(badgeNote(page)).toHaveCount(0);
    await expect(button).toHaveAttribute("aria-expanded", "false");

    // Enter with the focus on it.
    await button.focus();
    await page.keyboard.press("Enter");
    await expect(badgeNote(page)).toBeVisible();
    expect(await linesOf(badgeNote(page))).toEqual(SYDNEY_BADGE_LINES);
    expect(await above(button, badgeNote(page))).toBe(true);
    expect(await above(badgeNote(page), why(page))).toBe(true);
    // Its focus ring is drawn inside it, so the scrolling body does not clip its top.
    expect(
      await button.evaluate((e) =>
        parseFloat(getComputedStyle(e).outlineOffset),
      ),
    ).toBeLessThan(0);

    // Its link opens the drawer at the entry a5-census-wpp.
    await badgeNote(page)
      .getByRole("button", { name: "Open in Data & Sources", exact: true })
      .click();
    const drawer = page.getByTestId("receipts");
    await expect(drawer).toHaveAttribute("data-tab", "sources");
    const entry = drawer.locator('[data-source="a5-census-wpp"]');
    await expect(entry).toBeInViewport();
    await expect(entry).toBeFocused();
  });

  test("acceptance row 3: another region's panel opens with no note", async ({
    page,
  }) => {
    await open(page, "?r=11703");
    await badge(page).click();
    await expect(badgeNote(page)).toBeVisible();
    await mapRoot(page).focus();
    await page.keyboard.press("ArrowRight");
    await expect(mapRoot(page)).toHaveAttribute("data-selected", "10803");
    await expect(panel(page)).toHaveAttribute("data-region", "10803");
    await expect(badgeNote(page)).toHaveCount(0);
    await expect(badge(page)).toHaveAttribute("aria-expanded", "false");
  });

  test("acceptance row 4: a badge with no checks, and one whose periods differ", async ({
    page,
  }) => {
    await open(page, "?r=10103");
    await badge(page).click();
    expect(await linesOf(badgeNote(page))).toEqual([
      "Estimated resident population, 30 June 2025.",
      "People per square kilometre, 30 June 2025.",
      "Australian Bureau of Statistics: Regional Population, 2024–25. Terms: CC BY 4.0.",
      "Australian Bureau of Statistics: Statistical Area Level 3 allocation file, 2021. Terms: CC BY 4.0.",
      "Open in Data & Sources",
    ]);

    await open(page, "?r=11504");
    await badge(page).click();
    const lines = await linesOf(badgeNote(page));
    expect(lines.slice(0, 2)).toEqual([
      "Population growth over five years, June 2020 to June 2025.",
      "Estimated resident population, 30 June 2025.",
    ]);
    expect(lines.filter((l) => figureLines.has(l))).toHaveLength(2);
  });

  test("acceptance row 5: 'Why this badge' stays plain text", async ({
    page,
  }) => {
    await open(page, "?r=11703");
    const checks = panel(page).getByTestId("check");
    await expect(checks).toHaveCount(2);
    await expect(checks.first()).toBeVisible();
    await expect(why(page).locator("button")).toHaveCount(0);
  });

  test("acceptance row 6: 'On this map' and 'Nearest wonders'", async ({
    page,
  }) => {
    await open(page, "?r=11703");
    await expect(panel(page).getByTestId("on-this-map-source")).toHaveText(
      TRUE_AREA_LINE,
    );
    await expect(panel(page).getByTestId("wonders-source")).toHaveText(
      WONDERS_LINE,
    );
    await open(page, "?r=90101");
    await expect(panel(page).getByTestId("on-this-map-source")).toHaveText(
      INSET_LINE,
    );
  });

  test("acceptance row 7: the compare view's yields open their notes", async ({
    page,
  }) => {
    await open(page, "?r=11703&vs=20604");
    await expect(panel(page)).toHaveAttribute("data-compare", "20604");
    const table = panel(page).getByTestId("panel-body").locator("table");
    const science = table.getByRole("button", { name: "Science" });
    const housing = table.getByRole("button", { name: "Housing" });
    await expect(science).toHaveAttribute("aria-expanded", "false");
    const note = panel(page).getByTestId("compare-yield-note");
    await expect(note).toHaveCount(0);

    // A press anywhere in a name's cell is a press on its button: its corners and its middle.
    for (const b of [science, housing]) {
      const cell = (await b.locator("xpath=..").boundingBox())!;
      const points = [
        [cell.x + 2, cell.y + 2],
        [cell.x + cell.width - 2, cell.y + cell.height - 2],
        [cell.x + cell.width / 2, cell.y + cell.height / 2],
      ];
      for (const [x, y] of points) {
        const hit = await page.evaluate(
          ([x, y]) =>
            document.elementFromPoint(x, y)?.closest("button")?.textContent ??
            "",
          [x, y],
        );
        expect(hit).toBe(await b.textContent());
      }
    }

    await science.click();
    await expect(science).toHaveAttribute("aria-expanded", "true");
    await expect(note.locator("p").first()).toHaveText(
      "Average rank, out of 100, on three knowledge measures, August 2021.",
    );
    const tb = (await table.boundingBox())!;
    const nb = (await note.boundingBox())!;
    expect(tb.y + tb.height).toBeLessThanOrEqual(nb.y + 0.5);

    await housing.click();
    await expect(note).toHaveCount(1);
    await expect(science).toHaveAttribute("aria-expanded", "false");
    await expect(note.locator("p").first()).toHaveText(
      "Median house price divided by median annual employee income, 2023–24.",
    );

    await housing.click();
    await expect(note).toHaveCount(0);
    await expect(housing).toHaveAttribute("aria-expanded", "false");
  });

  test("acceptance row 8: All regions", async ({ page }) => {
    await page.goto("/regions");
    const entries = page.getByTestId("columns").locator(":scope > div");
    await expect(entries).toHaveCount(33);
    const heads = await entries
      .locator("dt")
      .evaluateAll((dts) => dts.map((d) => (d.textContent ?? "").trim()));
    expect(heads.slice(0, 6)).toEqual([
      "Gold",
      "Food",
      "Production",
      "Science",
      "Housing",
      "Hazard",
    ]);
    const gold = entries.first();
    await expect(
      gold.getByText("Median weekly household income, August 2021.", {
        exact: true,
      }),
    ).toBeVisible();
    await expect(
      gold.getByText(
        "Australian Bureau of Statistics: Census of Population and Housing 2021, General Community Profile. Terms: CC BY 4.0.",
        { exact: true },
      ),
    ).toBeVisible();

    const text = await page.locator("body").innerText();
    for (const sentence of [
      "A yield runs from 1 to 10: which tenth of the regions a region falls in, on the figure named under it here. For Housing and Hazard, 10 means the most pressure.",
      "Each column's period and source are listed under the table.",
    ])
      expect(text.split(sentence)).toHaveLength(2);
    // Where they are: the end of the first paragraph, and directly under "Columns".
    expect(await page.locator("h1 + p").first().innerText()).toMatch(
      /Each column's period and source are listed under the table\.$/,
    );
    await expect(
      page
        .locator("h2", { hasText: "Columns" })
        .locator("xpath=following-sibling::*[1]"),
    ).toHaveText(
      "A yield runs from 1 to 10: which tenth of the regions a region falls in, on the figure named under it here. For Housing and Hazard, 10 means the most pressure.",
    );

    // No yield's column heading holds a period.
    const table = page.getByTestId("regions-table");
    for (const y of yieldDefs) {
      const m = metrics.find((x) => x.id === y.quantity)!;
      const head = table.locator("thead th").nth(3 + yieldDefs.indexOf(y));
      await expect(head).not.toContainText(m.period);
    }
  });

  test("acceptance row 10: every figure, on two regions", async ({ page }) => {
    for (const code of ["11703", "90101"]) {
      await open(page, `?r=${code}`);
      for (const y of yieldDefs) {
        const m = metrics.find((x) => x.id === y.quantity)!;
        const name = y.id[0].toUpperCase() + y.id.slice(1);
        await yieldButton(page, name).click();
        const lines = await linesOf(yieldNote(page));
        expect(lines).toContain(`${m.label}, ${m.period}.`);
        expect(lines.some((l) => publishers.some((p) => l.includes(p)))).toBe(
          true,
        );
      }
      await badge(page).click();
      const lines = await linesOf(badgeNote(page));
      expect(lines.some((l) => figureLines.has(l))).toBe(true);
      expect(lines.some((l) => publishers.some((p) => l.includes(p)))).toBe(
        true,
      );
      for (const [id, line] of [
        ["on-this-map-source", code === "90101" ? INSET_LINE : TRUE_AREA_LINE],
        ["wonders-source", WONDERS_LINE],
      ]) {
        const el = panel(page).getByTestId(id);
        await el.scrollIntoViewIfNeeded();
        await expect(el).toHaveText(line);
        await expect(el).toBeInViewport();
      }
    }
  });
});

test.describe("on a phone", () => {
  test.beforeEach(async ({}, info) => {
    test.skip(!isPhone(info), "a row for the phone project");
  });

  test("acceptance row 9: a tap on the badge leaves the sheet where it is", async ({
    page,
  }) => {
    await open(page, "?r=11703");
    await expect(panel(page)).toHaveAttribute("data-sheet", "half");

    await badge(page).tap();
    await expect(badgeNote(page)).toBeVisible();
    expect(await above(badge(page), badgeNote(page))).toBe(true);
    await page.waitForTimeout(SETTLED);
    await expect(panel(page)).toHaveAttribute("data-sheet", "half");
    await badge(page).tap();
    await expect(badgeNote(page)).toHaveCount(0);
    await expect(panel(page)).toHaveAttribute("data-sheet", "half");

    await yieldButton(page, "Gold").tap();
    await expect(yieldNote(page).locator("p").first()).toHaveText(
      "Median weekly household income, August 2021.",
    );
    await yieldButton(page, "Gold").tap();
    await expect(yieldNote(page)).toHaveCount(0);

    // To the peek: half, then full, then peek.
    const grabber = page.getByRole("button", {
      name: "Resize panel",
      exact: true,
    });
    await grabber.tap();
    await expect(panel(page)).toHaveAttribute("data-sheet", "full");
    await page.waitForTimeout(SETTLED);
    await grabber.tap();
    await expect(panel(page)).toHaveAttribute("data-sheet", "peek");
    await page.waitForTimeout(SETTLED);

    await badge(page).tap();
    await expect(badgeNote(page)).toHaveCount(1);
    await page.waitForTimeout(SETTLED);
    await expect(panel(page)).toHaveAttribute("data-sheet", "peek");
  });
});
