// Session 5.2b's acceptance rows 2 to 9, on the built site: the pages About and All regions, the top
// bar's links and the menu (PHASES §7). A row that sets the window's size runs on the desktop
// project only; a touch row on the phone project only (shared ruling 13).
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, test, type Locator, type Page } from "@playwright/test";
import { isPhone, mapRoot, mapState, openMap, Pointer } from "./map-helpers";

type Box = { x: number; y: number; width: number; height: number };

async function boxOf(locator: Locator): Promise<Box> {
  const box = await locator.boundingBox();
  if (!box) throw new Error("no box");
  return box;
}

function windowSize(page: Page): { width: number; height: number } {
  const size = page.viewportSize();
  if (!size) throw new Error("no window size");
  return size;
}

const bodyRows = (page: Page) => page.locator("table tbody tr");
const firstName = (page: Page) =>
  bodyRows(page).first().locator("th, td").first();
const heading = (page: Page, label: string) =>
  page.getByRole("button", { name: label, exact: true });
const headerCell = (page: Page, label: string) =>
  page.locator("thead th").filter({ has: heading(page, label) });

/** The column's cell texts, top to bottom. */
async function columnTexts(page: Page, label: string): Promise<string[]> {
  return page.evaluate((label) => {
    const ths = [...document.querySelectorAll("thead th")];
    const i = ths.findIndex(
      (th) =>
        th.querySelector("button")?.textContent?.replace(/[▲▼]/g, "").trim() ===
        label,
    );
    return [...document.querySelectorAll("tbody tr")].map(
      (tr) => tr.children[i]?.textContent?.trim() ?? "",
    );
  }, label);
}

async function openRegions(page: Page) {
  await page.goto("/regions");
  await expect(page.getByTestId("regions-table")).toHaveAttribute(
    "data-ready",
    "true",
  );
}

/** The `##` headings of docs/copy/about.md, in order. */
function aboutHeadings(): string[] {
  const text = readFileSync(join(process.cwd(), "docs/copy/about.md"), "utf8");
  const body = text.slice(text.indexOf("\n---\n"));
  return [...body.matchAll(/^## (.+)$/gm)].map((m) => m[1].trim());
}

test.describe("acceptance row 2: it reads without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("/regions has all 340 rows in its HTML", async ({ page }) => {
    await page.goto("/regions");
    await expect(bodyRows(page)).toHaveCount(340);
    await expect(firstName(page)).toHaveText("Adelaide City");
    const sydney = bodyRows(page).filter({
      has: page.getByRole("link", { name: "Sydney Inner City", exact: true }),
    });
    await expect(sydney).toContainText("$2,222");
  });
});

test.describe("acceptance row 3: sorting", () => {
  test("population, then reversed", async ({ page }) => {
    await openRegions(page);
    await heading(page, "Estimated resident population").click();
    await expect(firstName(page)).toHaveText("Wyndham");
    expect((await columnTexts(page, "Estimated resident population"))[0]).toBe(
      "352,795",
    );
    await expect(
      headerCell(page, "Estimated resident population"),
    ).toHaveAttribute("aria-sort", "descending");
    await heading(page, "Estimated resident population").click();
    await expect(firstName(page)).toHaveText("Illawarra Catchment Reserve");
    expect((await columnTexts(page, "Estimated resident population"))[0]).toBe(
      "5",
    );
    await expect(
      headerCell(page, "Estimated resident population"),
    ).toHaveAttribute("aria-sort", "ascending");
  });

  test("house price: 'no data' last both ways, in Region order", async ({
    page,
  }) => {
    const label = "Median price of established houses sold";
    await openRegions(page);
    await heading(page, label).click();
    await expect(firstName(page)).toHaveText("Eastern Suburbs - North");
    let cells = await columnTexts(page, label);
    expect(cells[0]).toBe("$4,400,000");
    expect(cells.slice(-9)).toEqual(Array(9).fill("no data"));
    expect(cells.slice(0, -9)).not.toContain("no data");
    const tailDown = await columnTexts(page, "Region").then((n) => n.slice(-9));

    await heading(page, label).click();
    await expect(firstName(page)).toHaveText("Outback - South");
    cells = await columnTexts(page, label);
    expect(cells[0]).toBe("$176,500");
    expect(cells.slice(-9)).toEqual(Array(9).fill("no data"));
    const tailUp = await columnTexts(page, "Region").then((n) => n.slice(-9));
    expect(tailUp).toEqual(tailDown);
    expect(tailUp).toEqual(
      [...tailUp].sort((a, b) => a.localeCompare(b, "en")),
    );
  });

  test("Region once gives Z to A, twice A to Z", async ({ page }) => {
    await openRegions(page);
    await heading(page, "Region").click();
    await expect(firstName(page)).toHaveText("Young - Yass");
    await expect(headerCell(page, "Region")).toHaveAttribute(
      "aria-sort",
      "descending",
    );
    await heading(page, "Region").click();
    await expect(firstName(page)).toHaveText("Adelaide City");
    await expect(headerCell(page, "Region")).toHaveAttribute(
      "aria-sort",
      "ascending",
    );
  });
});

test("acceptance row 4: the Region link opens the region on the map", async ({
  page,
}) => {
  await openRegions(page);
  await page
    .getByRole("link", { name: "Sydney Inner City", exact: true })
    .click();
  await expect(mapRoot(page)).toHaveAttribute("data-ready", "true", {
    timeout: 15_000,
  });
  await expect(mapRoot(page)).toHaveAttribute("data-selected", "11703");
  await expect(page.getByTestId("panel")).toHaveAttribute(
    "data-region",
    "11703",
  );
});

test.describe("acceptance row 5: it scrolls on a phone", () => {
  for (const path of ["/regions", "/about"]) {
    test(`a swipe up scrolls ${path}`, async ({ page }, info) => {
      test.skip(!isPhone(info), "a touch row");
      if (path === "/regions") await openRegions(page);
      else await page.goto(path);
      const vp = windowSize(page);
      const x = Math.round(vp.width / 2);
      await new Pointer(page, true).drag(
        { x, y: Math.round(vp.height * 0.8) },
        { x, y: Math.round(vp.height * 0.35) },
      );
      await expect
        .poll(() => page.evaluate(() => window.scrollY))
        .toBeGreaterThan(0);
    });
  }

  test("the table scrolls sideways with its Region column held", async ({
    page,
  }, info) => {
    test.skip(!isPhone(info), "a touch row");
    await openRegions(page);
    const box = page.getByTestId("regions-scroll");
    const style = await box.evaluate((el) => {
      const s = getComputedStyle(el);
      return { overflowX: s.overflowX, pointerEvents: s.pointerEvents };
    });
    expect(style.overflowX).toBe("auto");
    expect(style.pointerEvents).not.toBe("none");
    // A row in the window, so the swipe lands on the table's body.
    const row = bodyRows(page).nth(3);
    await row.scrollIntoViewIfNeeded();
    const nameCell = row.locator("th, td").first();
    const before = await boxOf(nameCell);
    const rowBox = await boxOf(row);
    const vp = windowSize(page);
    const y = Math.round(rowBox.y + rowBox.height / 2);
    await new Pointer(page, true).drag(
      { x: Math.round(vp.width * 0.85), y },
      { x: Math.round(vp.width * 0.4), y },
    );
    await expect
      .poll(() => box.evaluate((el) => el.scrollLeft))
      .toBeGreaterThan(0);
    const after = await boxOf(nameCell);
    expect(after.x).toBeCloseTo(before.x, 0);
  });
});

test.describe("acceptance row 6: About", () => {
  test("the title, the eight headings in order, and the credit", async ({
    page,
  }) => {
    await page.goto("/about");
    await expect(page).toHaveTitle("About | OzCiv");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "About OzCiv",
    );
    const wanted = aboutHeadings();
    expect(wanted).toHaveLength(8);
    expect(wanted[0]).toBe("Acknowledgement of Country");
    await expect(page.getByRole("heading", { level: 2 })).toHaveText(wanted);
    await expect(page.locator("main")).toContainText(
      "OzCiv was inspired by Andrej Karpathy's usaciv, a hex map of the United States built from county data.",
    );
  });

  test("the bends link opens the drawer on its second tab", async ({
    page,
  }) => {
    await page.goto("/about");
    await page
      .getByRole("link", { name: "Every way the map bends the truth" })
      .click();
    await expect(mapRoot(page)).toHaveAttribute("data-ready", "true", {
      timeout: 15_000,
    });
    await expect(page.getByTestId("receipts")).toHaveAttribute(
      "data-tab",
      "bends",
    );
  });
});

test.describe("acceptance row 7: the links and the menu", () => {
  test("the desktop top bar's links open the pages", async ({ page }, info) => {
    test.skip(isPhone(info), "a row that sets the window's size");
    await page.setViewportSize({ width: 1440, height: 900 });
    await openMap(page);
    const bar = page.getByRole("banner");
    await expect(bar.getByRole("button", { name: "Menu" })).toBeHidden();
    await bar.getByRole("link", { name: "About", exact: true }).click();
    await expect(page).toHaveURL(/\/about$/);
    await expect(page).toHaveTitle("About | OzCiv");
    await openMap(page);
    await page
      .getByRole("banner")
      .getByRole("link", { name: "All regions", exact: true })
      .click();
    await expect(page).toHaveURL(/\/regions$/);
    await expect(page).toHaveTitle("All regions | OzCiv");
  });

  for (const size of ["1024x768", "phone"] as const) {
    test(`the menu at ${size}`, async ({ page }, info) => {
      test.skip(isPhone(info) !== (size === "phone"), "the other project");
      if (size !== "phone")
        await page.setViewportSize({ width: 1024, height: 768 });
      const map = await openMap(page);
      const bar = page.getByRole("banner");
      await expect(
        bar.getByRole("link", { name: "About", exact: true }),
      ).toBeHidden();
      const button = bar.getByRole("button", { name: "Menu", exact: true });
      const b = await boxOf(button);
      expect(b.width).toBeGreaterThanOrEqual(40);
      expect(b.height).toBeGreaterThanOrEqual(40);
      await expect(button).toHaveAttribute("aria-expanded", "false");
      const pointer = new Pointer(page, isPhone(info));

      // Four items (5.2c, ruling 9), each at least 44 px high; "Data & Sources" opens the drawer.
      await pointer.click(b.x + b.width / 2, b.y + b.height / 2);
      await expect(button).toHaveAttribute("aria-expanded", "true");
      const menu = page.getByTestId("menu");
      const items = menu.getByRole("listitem");
      await expect(items).toHaveCount(4);
      await expect(items).toHaveText([
        "About",
        "All regions",
        "Data & Sources",
        "Share this map",
      ]);
      for (const control of await menu.locator("a, button").all())
        expect((await boxOf(control)).height).toBeGreaterThanOrEqual(44);
      const sources = await boxOf(
        menu.getByRole("button", { name: "Data & Sources" }),
      );
      await pointer.click(
        sources.x + sources.width / 2,
        sources.y + sources.height / 2,
      );
      await expect(page.getByTestId("receipts")).toHaveAttribute(
        "data-tab",
        "sources",
      );
      await expect(menu).toBeHidden();
      await page
        .getByRole("button", { name: "Close Data & Sources", exact: true })
        .click();
      await expect(page.getByTestId("receipts")).toBeHidden();

      // A tap on the map closes the menu and does nothing else.
      await pointer.click(b.x + b.width / 2, b.y + b.height / 2);
      await expect(menu).toBeVisible();
      const selected = (await mapState(page)).selected;
      const mapBox = await boxOf(map);
      await pointer.click(
        mapBox.x + mapBox.width / 2,
        mapBox.y + mapBox.height / 2,
      );
      await expect(menu).toBeHidden();
      await expect(button).toHaveAttribute("aria-expanded", "false");
      await page.waitForTimeout(400);
      expect((await mapState(page)).selected).toBe(selected);
      await expect(page.getByTestId("panel")).toHaveCount(0);

      // Esc closes it.
      await pointer.click(b.x + b.width / 2, b.y + b.height / 2);
      await expect(menu).toBeVisible();
      await page.keyboard.press("Escape");
      await expect(menu).toBeHidden();

      // "About" opens /about.
      await pointer.click(b.x + b.width / 2, b.y + b.height / 2);
      const about = await boxOf(menu.getByRole("link", { name: "About" }));
      await pointer.click(
        about.x + about.width / 2,
        about.y + about.height / 2,
      );
      await expect(page).toHaveURL(/\/about$/);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(
        "About OzCiv",
      );
    });
  }
});

test.describe("acceptance row 8: the pages' frame", () => {
  for (const [path, current] of [
    ["/about", "About"],
    ["/regions", "All regions"],
  ] as const) {
    test(`${path} links back to the map and marks itself`, async ({ page }) => {
      await page.goto(path);
      const bar = page.getByRole("banner");
      await expect(
        bar.getByRole("link", { name: current, exact: true }),
      ).toHaveAttribute("aria-current", "page");
      for (const other of ["Map", "About", "All regions"].filter(
        (n) => n !== current,
      ))
        await expect(
          bar.getByRole("link", { name: other, exact: true }),
        ).not.toHaveAttribute("aria-current", /.*/);
      await bar
        .getByRole("link", { name: "OzCiv, back to the map", exact: true })
        .click();
      await expect(mapRoot(page)).toHaveAttribute("data-ready", "true", {
        timeout: 15_000,
      });
      expect(new URL(page.url()).pathname).toBe("/");
    });
  }
});

test("acceptance row 9: a wheel over the map's top bar does not scroll the page", async ({
  page,
}, info) => {
  test.skip(isPhone(info), "a wheel is the desktop's");
  await openMap(page);
  const bar = await boxOf(page.getByRole("banner"));
  await page.mouse.move(bar.x + bar.width / 2, bar.y + bar.height / 2);
  await page.mouse.wheel(0, 600);
  await page.waitForTimeout(300);
  expect(
    await page.evaluate(() => [
      window.scrollY,
      document.documentElement.scrollTop,
      document.body.scrollTop,
    ]),
  ).toEqual([0, 0, 0]);
});

test.describe("review: the menu and what else is open", () => {
  test("a drawer opened by the keyboard closes the menu, and Esc then closes the drawer", async ({
    page,
  }, info) => {
    test.skip(isPhone(info), "a row that sets the window's size");
    await page.setViewportSize({ width: 1024, height: 768 });
    await openMap(page);
    const button = page.getByRole("button", { name: "Menu", exact: true });
    await button.focus();
    await page.keyboard.press("Enter");
    await expect(page.getByTestId("menu")).toBeVisible();
    await page
      .getByTestId("pill")
      .getByRole("button", { name: /Where the map bends/ })
      .focus();
    await page.keyboard.press("Enter");
    await expect(page.getByTestId("receipts")).toHaveAttribute(
      "data-tab",
      "bends",
    );
    await expect(page.getByTestId("menu")).toBeHidden();
    await page.keyboard.press("Escape");
    await expect(page.getByTestId("receipts")).toBeHidden();
  });

  test("Esc closes the search list before the menu", async ({ page }, info) => {
    test.skip(isPhone(info), "a row that sets the window's size");
    await page.setViewportSize({ width: 1024, height: 768 });
    await openMap(page);
    const button = page.getByRole("button", { name: "Menu", exact: true });
    await button.focus();
    await page.keyboard.press("Enter");
    await expect(page.getByTestId("menu")).toBeVisible();
    await page.keyboard.press("/");
    await page.keyboard.type("syd");
    await expect(page.getByTestId("search-list")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByTestId("search-list")).toBeHidden();
    await expect(page.getByTestId("menu")).toBeVisible();
  });
});
