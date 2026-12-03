// Session 5.2a's acceptance rows 3 to 13, on the built site: the Data & Sources drawer (PHASES §7).
// "At three sizes" (shared ruling 13): the desktop project at 1,440 × 900 and at 1,024 × 768, and the
// phone project. A row that sets the window's size runs on the desktop project only; a touch row on
// the phone project only. Touch rows start at least 12 px from any control they are not aimed at.
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, test, type Locator, type Page } from "@playwright/test";
import {
  data,
  hexOnPage,
  isPhone,
  mapRoot,
  mapState,
  openMap,
  Pointer,
  settle,
} from "./map-helpers";

type Box = { x: number; y: number; width: number; height: number };

const drawer = (page: Page) => page.getByTestId("receipts");
const scrim = (page: Page) => page.getByTestId("receipts-scrim");
const body = (page: Page) => page.getByTestId("receipts-body");
const closeButton = (page: Page) =>
  page.getByRole("button", { name: "Close Data & Sources", exact: true });
const tab = (page: Page, name: string) =>
  page.getByRole("tab", { name, exact: true });
const panel = (page: Page) => page.getByTestId("panel");
const railButton = (page: Page) =>
  page
    .getByRole("navigation", { name: "Layers" })
    .getByRole("button", { name: "Data & Sources", exact: true });
const legend = (page: Page) => page.getByRole("region", { name: "Legend" });
const pillNote = (page: Page) =>
  page.getByTestId("pill").getByTestId("pill-note");
const bendsLink = (page: Page) =>
  panel(page).getByRole("button", { name: "Where the map bends", exact: true });
const field = (page: Page) =>
  page.getByRole("combobox", { name: "Search regions and places" });

/** Past the sheet's move, `rise`, any pan that keeps a tile in view, and the settle after them. */
const SETTLED = 1200;

const SIZES = [
  { name: "1440x900", width: 1440, height: 900 },
  { name: "1024x768", width: 1024, height: 768 },
  { name: "phone", width: 0, height: 0 },
] as const;

type Size = (typeof SIZES)[number];

async function atSize(page: Page, size: Size, phone: boolean) {
  test.skip(phone !== (size.name === "phone"), "a row for the other project");
  if (size.width)
    await page.setViewportSize({ width: size.width, height: size.height });
}

async function boxOf(locator: Locator): Promise<Box> {
  const box = await locator.boundingBox();
  if (!box) throw new Error("no box");
  return box;
}

const middle = (b: Box) => ({ x: b.x + b.width / 2, y: b.y + b.height / 2 });

/** Whether the focus is inside the drawer. */
const focusInDrawer = (page: Page) =>
  page.evaluate(
    () =>
      !!document
        .querySelector("[data-testid=receipts]")
        ?.contains(document.activeElement),
  );

for (const size of SIZES) {
  test(`acceptance row 3: journey 2 at ${size.name}`, async ({
    page,
  }, info) => {
    const phone = isPhone(info);
    await atSize(page, size, phone);
    const map = await openMap(page);
    const sydney = await hexOnPage(page, 11169);
    await new Pointer(page, phone).click(sydney.x, sydney.y);
    await expect(map).toHaveAttribute("data-selected", "11703");
    await page.waitForTimeout(SETTLED);
    const row = panel(page).locator(
      '[data-metric="median_household_income_weekly"]',
    );
    await row.getByRole("button").first().click();
    await row
      .getByRole("button", { name: "Open in Data & Sources", exact: true })
      .click();
    await expect(drawer(page)).toBeVisible();
    await expect(drawer(page)).toHaveAttribute("data-tab", "sources");
    const entry = drawer(page).locator('[data-source="a4-census-gcp"]');
    await expect(entry).toBeInViewport();
    await expect(entry).toBeFocused();
    // Brought to the body's top: the drawer did not open at its top (the entry is the fourth).
    expect(await body(page).evaluate((el) => el.scrollTop)).toBeGreaterThan(0);
    for (const text of [
      "Census of Population and Housing 2021, General Community Profile",
      "Australian Bureau of Statistics",
      "CC BY 4.0",
      "Fetched by script on 28 November 2026.",
    ])
      await expect(entry).toContainText(text);
  });
}

test.describe("acceptance row 4: what opens it", () => {
  test("at 1,440 × 900 the rail's button opens the first tab", async ({
    page,
  }, info) => {
    test.skip(isPhone(info), "a row that sets the window's size");
    await page.setViewportSize({ width: 1440, height: 900 });
    await openMap(page);
    await railButton(page).click();
    await expect(drawer(page)).toHaveAttribute("data-tab", "sources");
  });

  test("at 1,440 × 900 the legend card's note link opens the second", async ({
    page,
  }, info) => {
    test.skip(isPhone(info), "a row that sets the window's size");
    await page.setViewportSize({ width: 1440, height: 900 });
    await openMap(page);
    await legend(page)
      .getByTestId("note-line")
      .getByRole("button", { name: "Where the map bends", exact: true })
      .click();
    await expect(drawer(page)).toHaveAttribute("data-tab", "bends");
  });

  test("at 1,440 × 900 on /?r=11703 the panel's link opens the second", async ({
    page,
  }, info) => {
    test.skip(isPhone(info), "a row that sets the window's size");
    await page.setViewportSize({ width: 1440, height: 900 });
    await openMap(page, "?r=11703");
    await bendsLink(page).click();
    await expect(drawer(page)).toHaveAttribute("data-tab", "bends");
  });

  test("at 1,440 × 900 on /?r=11703 the note names Sydney, and All 11 enlarged cities opens the second", async ({
    page,
  }, info) => {
    test.skip(isPhone(info), "a row that sets the window's size");
    await page.setViewportSize({ width: 1440, height: 900 });
    await openMap(page, "?r=11703");
    await settle(page);
    const note = legend(page).getByTestId("note-line");
    await expect(note).toContainText("Sydney");
    await note
      .getByRole("button", { name: "All 11 enlarged cities", exact: true })
      .click();
    await expect(drawer(page)).toHaveAttribute("data-tab", "bends");
  });

  for (const size of SIZES.slice(1)) {
    test(`at ${size.name} the pill's note line opens the second`, async ({
      page,
    }, info) => {
      await atSize(page, size, isPhone(info));
      await openMap(page);
      await expect(pillNote(page)).toHaveJSProperty("tagName", "BUTTON");
      await pillNote(page).click();
      await expect(drawer(page)).toHaveAttribute("data-tab", "bends");
    });
  }

  test("on a phone the panel's two links are at least 36 px high", async ({
    page,
  }, info) => {
    test.skip(!isPhone(info), "a row for the phone project");
    await openMap(page, "?r=11703");
    await page.waitForTimeout(SETTLED);
    const link = bendsLink(page);
    await link.scrollIntoViewIfNeeded();
    expect((await boxOf(link)).height).toBeGreaterThanOrEqual(36);
    const row = panel(page).locator(
      '[data-metric="median_household_income_weekly"]',
    );
    await row.getByRole("button").first().click();
    const open = row.getByRole("button", {
      name: "Open in Data & Sources",
      exact: true,
    });
    await open.scrollIntoViewIfNeeded();
    expect((await boxOf(open)).height).toBeGreaterThanOrEqual(36);
  });
});

test.describe("acceptance row 5: it closes three ways", () => {
  for (const size of SIZES) {
    test(`the Close button and Esc at ${size.name}`, async ({ page }, info) => {
      await atSize(page, size, isPhone(info));
      const map = await openMap(page, "?r=11703");
      await page.waitForTimeout(SETTLED);
      const link = bendsLink(page);
      await link.click();
      await expect(drawer(page)).toBeVisible();
      const close = await boxOf(closeButton(page));
      expect(Math.round(close.width)).toBe(36);
      expect(Math.round(close.height)).toBe(36);
      await closeButton(page).click();
      await expect(drawer(page)).toHaveCount(0);
      await expect(scrim(page)).toHaveCount(0);
      await expect(link).toBeFocused();

      await link.click();
      await expect(drawer(page)).toBeVisible();
      await page.keyboard.press("Escape");
      await expect(drawer(page)).toHaveCount(0);
      await expect(map).toHaveAttribute("data-selected", "11703");
      await expect(panel(page)).toBeVisible();
    });
  }

  test("at 1,440 × 900 a click on the scrim closes it and does not reach the search field", async ({
    page,
  }, info) => {
    test.skip(isPhone(info), "a row that sets the window's size");
    await page.setViewportSize({ width: 1440, height: 900 });
    await openMap(page);
    await railButton(page).click();
    await expect(scrim(page)).toBeVisible();
    const at = middle(await boxOf(field(page)));
    await page.mouse.click(at.x, at.y);
    await expect(drawer(page)).toHaveCount(0);
    await expect(field(page)).not.toBeFocused();
  });

  test("at 1,024 × 768 opening from the pill closes the legend card, and one Esc closes the drawer", async ({
    page,
  }, info) => {
    test.skip(isPhone(info), "a row that sets the window's size");
    await page.setViewportSize({ width: 1024, height: 768 });
    await openMap(page);
    await page.getByRole("button", { name: "Legend", exact: true }).click();
    await expect(legend(page)).toBeVisible();
    await pillNote(page).click();
    await expect(drawer(page)).toBeVisible();
    await expect(legend(page)).toBeHidden();
    await page.keyboard.press("Escape");
    await expect(drawer(page)).toHaveCount(0);
  });

  test("on a phone a tap on the Close button closes it", async ({
    page,
  }, info) => {
    test.skip(!isPhone(info), "a touch row");
    await openMap(page, "?sources=1");
    await expect(drawer(page)).toBeVisible();
    await new Pointer(page, true).click(
      ...(Object.values(middle(await boxOf(closeButton(page)))) as [
        number,
        number,
      ]),
    );
    await expect(drawer(page)).toHaveCount(0);
  });

  test("opened by /?sources=1, closing it puts the focus on the map", async ({
    page,
  }) => {
    const map = await openMap(page, "?sources=1");
    await expect(drawer(page)).toBeVisible();
    await closeButton(page).click();
    await expect(drawer(page)).toHaveCount(0);
    await expect(map).toBeFocused();
  });
});

for (const size of SIZES) {
  test(`acceptance row 6: the tabs at ${size.name}`, async ({ page }, info) => {
    await atSize(page, size, isPhone(info));
    await openMap(page, "?sources=1");
    await expect(drawer(page)).toBeVisible();
    await expect(page.getByRole("tab")).toHaveCount(2);
    await expect(tab(page, "Sources")).toHaveAttribute("aria-selected", "true");
    await expect(tab(page, "Where the map bends the truth")).toBeVisible();
    await tab(page, "Sources").focus();
    await page.keyboard.press("ArrowRight");
    await expect(drawer(page)).toHaveAttribute("data-tab", "bends");
    await expect(tab(page, "Where the map bends the truth")).toBeFocused();
    const shown = page.getByRole("tabpanel");
    await expect(
      shown.getByRole("heading", { name: "Where the map bends the truth" }),
    ).toBeVisible();
    await expect(shown.getByRole("table")).toBeVisible();
    await expect(
      shown.getByRole("heading", { name: "Not about the drawing" }),
    ).toBeVisible();
    await page.keyboard.press("ArrowLeft");
    await expect(drawer(page)).toHaveAttribute("data-tab", "sources");
    await page.keyboard.press("ArrowRight");

    // Tab from the drawer's last control comes back inside it, and Shift+Tab from its first.
    await drawer(page).evaluate((root) => {
      const all = [
        ...root.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), summary, [tabindex="0"]',
        ),
      ].filter((el) => el.offsetParent !== null);
      all[all.length - 1].focus();
    });
    await page.keyboard.press("Tab");
    expect(await focusInDrawer(page)).toBe(true);
    await closeButton(page).focus();
    await page.keyboard.press("Shift+Tab");
    expect(await focusInDrawer(page)).toBe(true);
    for (let i = 0; i < 12; i++) {
      await page.keyboard.press("Tab");
      expect(await focusInDrawer(page)).toBe(true);
    }
  });
}

for (const size of SIZES) {
  test(`acceptance row 7: the bars at ${size.name}`, async ({ page }, info) => {
    await atSize(page, size, isPhone(info));
    await openMap(page, "?sources=bends");
    await expect(drawer(page)).toHaveAttribute("data-tab", "bends");
    const rows = drawer(page).locator("tr[data-city]");
    await expect(rows).toHaveCount(11);
    const widths: Record<string, { solid: number; outlined: number }> = {};
    for (const r of await rows.all()) {
      const name = (await r.getAttribute("data-city"))!;
      widths[name] = {
        solid: (await boxOf(r.getByTestId("bar-true"))).width,
        outlined: (await boxOf(r.getByTestId("bar-drawn"))).width,
      };
    }
    const sydney = widths.Sydney;
    for (const [name, w] of Object.entries(widths))
      if (name !== "Sydney")
        expect(w.outlined, name).toBeLessThan(sydney.outlined);
    expect(
      Math.abs(sydney.solid - (18.2 / 47) * sydney.outlined),
    ).toBeLessThanOrEqual(1);
    expect(
      Math.abs(widths.Newcastle.outlined - (3 / 47) * sydney.outlined),
    ).toBeLessThanOrEqual(1);
  });
}

test("acceptance row 8: it scrolls under a finger", async ({ page }, info) => {
  test.skip(!isPhone(info), "a touch row");
  const map = await openMap(page, "?sources=1");
  await expect(drawer(page)).toBeVisible();
  const cx = await map.getAttribute("data-cx");
  const style = await body(page).evaluate((el) => {
    const s = getComputedStyle(el);
    return { overflowY: s.overflowY, pointerEvents: s.pointerEvents };
  });
  expect(style.overflowY).toBe("auto");
  expect(style.pointerEvents).not.toBe("none");
  const b = await boxOf(body(page));
  const x = b.x + b.width / 2;
  // A slow one-finger swipe up: 40 moves, 30 ms apart (Chromium can lose a fast one).
  const cdp = await page.context().newCDPSession(page);
  const touch = (type: string, y?: number) =>
    cdp.send("Input.dispatchTouchEvent", {
      type: type as "touchStart",
      touchPoints: y === undefined ? [] : [{ x, y, id: 0 }],
    });
  const from = b.y + b.height * 0.8;
  const to = b.y + b.height * 0.2;
  await touch("touchStart", from);
  for (let i = 1; i <= 40; i++) {
    await touch("touchMove", from + ((to - from) * i) / 40);
    await page.waitForTimeout(30);
  }
  await touch("touchEnd");
  await expect
    .poll(() => body(page).evaluate((el) => el.scrollTop))
    .toBeGreaterThan(0);
  expect(await map.getAttribute("data-cx")).toBe(cx);
});

test.describe("acceptance row 9: from the address", () => {
  for (const [query, tabId] of [
    ["?sources=bends", "bends"],
    ["?sources=1", "sources"],
  ] as const) {
    test(`/${query} opens the ${tabId} tab and is not written back`, async ({
      page,
    }) => {
      await openMap(page, query);
      await expect(drawer(page)).toHaveAttribute("data-tab", tabId);
      await settle(page);
      expect(new URL(page.url()).searchParams.has("sources")).toBe(false);
    });
  }
});

test.describe("acceptance row 10: links and loading", () => {
  test("each of the 20 titles opens in a new tab with no access to this page", async ({
    page,
  }) => {
    await openMap(page, "?sources=1");
    const entries = drawer(page).locator("[data-source]");
    await expect(entries).toHaveCount(20);
    for (const [i, source] of data.sources.sources.entries()) {
      const entry = entries.nth(i);
      await expect(entry).toHaveAttribute("data-source", source.id);
      const title = entry.getByRole("link", {
        name: source.title,
        exact: true,
      });
      await expect(title).toHaveAttribute("href", source.url);
      await expect(title).toHaveAttribute("target", "_blank");
      const rel = (await title.getAttribute("rel")) ?? "";
      expect(rel.split(/\s+/)).toEqual(
        expect.arrayContaining(["noopener", "noreferrer"]),
      );
    }
  });

  test("no script out/index.html loads holds the drawer's words", async ({}, info) => {
    test.skip(isPhone(info), "one check of the files is enough");
    const out = join(__dirname, "..", "out");
    const html = readFileSync(join(out, "index.html"), "utf8");
    const srcs = [...html.matchAll(/<script[^>]*\ssrc="([^"]+)"/g)].map(
      (m) => m[1],
    );
    expect(srcs.length).toBeGreaterThan(0);
    for (const src of srcs) {
      const text = readFileSync(
        join(out, decodeURI(src.split("?")[0])),
        "utf8",
      );
      expect(text.includes("Files and checksums"), src).toBe(false);
    }
    expect(html.includes("Files and checksums")).toBe(false);
  });
});

test("acceptance row 11: the four pictures", async ({}, info) => {
  test.skip(isPhone(info), "one check of the files is enough");
  const dir = join(__dirname, "..", "reports", "panel");
  for (const name of [
    "1440x900-sources",
    "1440x900-bends",
    "390x844-sources",
    "390x844-bends",
  ]) {
    const file = join(dir, `${name}.png`);
    expect(existsSync(file), file).toBe(true);
    expect(readFileSync(file).subarray(1, 4).toString()).toBe("PNG");
  }
});

test.describe("acceptance row 12: under the drawer", () => {
  test("keys and the wheel do not reach the map, and Esc closes the drawer alone", async ({
    page,
  }, info) => {
    test.skip(isPhone(info), "a row that sets the window's size");
    await page.setViewportSize({ width: 1440, height: 900 });
    const map = await openMap(page, "?r=11703&vs=20604");
    await page.waitForTimeout(SETTLED);
    await expect(map).toHaveAttribute("data-compare", "20604");
    await railButton(page).click();
    await expect(drawer(page)).toBeVisible();
    const before = await mapState(page);
    for (const key of ["c", "2", "+", "/", "ArrowUp"])
      await page.keyboard.press(key);
    await page.waitForTimeout(400);
    await expect(map).toHaveAttribute("data-compare", "20604");
    const after = await mapState(page);
    expect(after.layer).toBe(before.layer);
    expect(after.s).toBe(before.s);
    expect(after.selected).toBe("11703");
    await expect(field(page)).not.toBeFocused();
    expect(await focusInDrawer(page)).toBe(true);

    const s = await boxOf(scrim(page));
    await page.mouse.move(s.x + 200, s.y + 450);
    await page.mouse.wheel(0, -400);
    await page.waitForTimeout(400);
    expect((await mapState(page)).s).toBe(before.s);

    await page.keyboard.press("Escape");
    await expect(drawer(page)).toHaveCount(0);
    await expect(panel(page)).toHaveAttribute("data-compare", "20604");
    await expect(page.getByTestId("compare-head")).toBeVisible();
  });

  test("/?r=11703&sources=1 shows the panel and the drawer, and keeps r", async ({
    page,
  }) => {
    await openMap(page, "?r=11703&sources=1");
    await expect(panel(page)).toHaveAttribute("data-region", "11703");
    await expect(drawer(page)).toBeVisible();
    await settle(page);
    // PHASES 5.2c, ruling 9: after a cold open the region is kept in the path.
    expect(new URL(page.url()).pathname).toBe("/r/sydney-inner-city");
  });

  test("/?sources=x shows no drawer", async ({ page }) => {
    await openMap(page, "?sources=x");
    await settle(page);
    await expect(drawer(page)).toHaveCount(0);
  });
});

test("acceptance row 13: a sideways window", async ({ page }, info) => {
  test.skip(isPhone(info), "a row that sets the window's size");
  await page.setViewportSize({ width: 888, height: 378 });
  await openMap(page, "?r=11703");
  await page.waitForTimeout(SETTLED);
  const link = bendsLink(page);
  await link.click();
  await expect(drawer(page)).toHaveAttribute("data-tab", "bends");
  const box = await boxOf(drawer(page));
  expect(Math.round(box.x)).toBe(0);
  expect(Math.round(box.y)).toBe(0);
  expect(Math.round(box.width)).toBe(888);
  expect(Math.round(box.height)).toBe(378);
  const close = await boxOf(closeButton(page));
  expect(Math.round(close.width)).toBe(36);
  expect(Math.round(close.height)).toBe(36);
  await closeButton(page).click();
  await expect(drawer(page)).toHaveCount(0);
  await expect(link).toBeFocused();
  expect(Math.round((await boxOf(panel(page))).width)).toBe(344);
  await expect(mapRoot(page)).toHaveAttribute("data-selected", "11703");
});

// Fixes from the review before hand-off, each written to fail first.
test.describe("review: the drawer's Tab order", () => {
  /** A short description of the focused element. */
  const focused = (page: Page) =>
    page.evaluate(() => {
      const el = document.activeElement as HTMLElement | null;
      if (!el) return "";
      return `${el.tagName}|${el.getAttribute("role") ?? ""}|${el.textContent?.slice(0, 40) ?? ""}`;
    });

  test("Tab walks the Sources tab past closed file lists, and not onto the unselected tab", async ({
    page,
  }, info) => {
    test.skip(isPhone(info), "keyboard");
    await openMap(page, "?sources=1");
    await expect(drawer(page)).toBeVisible();
    await closeButton(page).focus();
    const seen: string[] = [await focused(page)];
    for (let i = 0; i < 16; i++) {
      await page.keyboard.press("Tab");
      seen.push(await focused(page));
    }
    for (let i = 1; i < seen.length; i++)
      expect(seen[i], `Tab ${i} did not move`).not.toBe(seen[i - 1]);
    expect(seen.some((s) => s.includes("Where the map bends the truth"))).toBe(
      false,
    );
    // Past the first entry's closed "Files and checksums", to the second entry's title.
    expect(
      seen.some((s) => s.includes("Statistical Area Level 3 allocation")),
    ).toBe(true);
    expect(await focusInDrawer(page)).toBe(true);
  });

  test("opened at an entry, Tab goes to that entry's title", async ({
    page,
  }, info) => {
    test.skip(isPhone(info), "keyboard");
    await page.setViewportSize({ width: 1440, height: 900 });
    await openMap(page, "?r=11703");
    await page.waitForTimeout(SETTLED);
    const row = panel(page).locator(
      '[data-metric="median_household_income_weekly"]',
    );
    await row.getByRole("button").first().click();
    await row
      .getByRole("button", { name: "Open in Data & Sources", exact: true })
      .click();
    const entry = drawer(page).locator('[data-source="a4-census-gcp"]');
    await expect(entry).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(
      entry.getByRole("link", {
        name: "Census of Population and Housing 2021, General Community Profile",
      }),
    ).toBeFocused();
    await page.keyboard.press("Shift+Tab");
    expect(await focusInDrawer(page)).toBe(true);
  });

  test("Shift+Tab from the heading stays inside", async ({ page }, info) => {
    test.skip(isPhone(info), "keyboard");
    await openMap(page, "?sources=bends");
    await expect(
      drawer(page).getByRole("heading", { name: "Data & Sources" }),
    ).toBeFocused();
    await page.keyboard.press("Shift+Tab");
    expect(await focusInDrawer(page)).toBe(true);
  });
});

// Fable's check of the build (ruling 10), each written to fail first.
test("fable: a file's size says its unit", async ({ page }) => {
  await openMap(page, "?sources=1");
  const entry = drawer(page).locator('[data-source="a3-mesh-blocks"]');
  await entry.locator("summary").click();
  await expect(entry).toContainText("20,000,485 bytes");
});

for (const size of SIZES.slice(1)) {
  test(`fable: the pill's note button is at least 36 px high at ${size.name}, and the pill keeps its box`, async ({
    page,
  }, info) => {
    const phone = isPhone(info);
    await atSize(page, size, phone);
    await openMap(page);
    const note = await boxOf(pillNote(page));
    const pill = await boxOf(page.getByTestId("pill"));
    expect(note.height).toBeGreaterThanOrEqual(36);
    // The pill keeps its box: its height is what it is with the button's padding and margin taken
    // away. (Not a height in px: the note wraps differently in another font; shared ruling 6.)
    const bare = await pillNote(page).evaluate((el) => {
      const button = el as HTMLElement;
      button.style.padding = "0";
      button.style.margin = "0";
      const height = button
        .closest('[data-testid="pill"]')!
        .getBoundingClientRect().height;
      button.style.padding = "";
      button.style.margin = "";
      return height;
    });
    expect(Math.abs(pill.height - bare)).toBeLessThanOrEqual(0.01);
  });
}

test("fable: with the focus on the page's body, the drawer stops the map's keys and leaves the browser's", async ({
  page,
}, info) => {
  test.skip(isPhone(info), "keyboard");
  await page.setViewportSize({ width: 1440, height: 900 });
  const map = await openMap(page, "?r=11703&sources=1");
  await expect(drawer(page)).toBeVisible();
  await page.evaluate(() => (document.activeElement as HTMLElement).blur());
  const allowed = await page.evaluate(() =>
    [
      { key: "r", ctrlKey: true },
      { key: "F5" },
      { key: "ArrowLeft", altKey: true },
      { key: "f", ctrlKey: true },
    ].map((init) =>
      document.body.dispatchEvent(
        new KeyboardEvent("keydown", {
          ...init,
          bubbles: true,
          cancelable: true,
        }),
      ),
    ),
  );
  expect(allowed).toEqual([true, true, true, true]);
  const before = await mapState(page);
  await page.keyboard.press("c");
  await page.keyboard.press("2");
  await page.waitForTimeout(300);
  const after = await mapState(page);
  expect(after.layer).toBe(before.layer);
  await expect(panel(page)).toHaveAttribute("data-compare", "");
  await expect(panel(page)).toHaveAttribute("data-picking", "");
  await page.evaluate(() => (document.activeElement as HTMLElement).blur());
  await page.keyboard.press("Tab");
  expect(await focusInDrawer(page)).toBe(true);
  await page.evaluate(() => (document.activeElement as HTMLElement).blur());
  await page.keyboard.press("Escape");
  await expect(drawer(page)).toHaveCount(0);
  await expect(map).toHaveAttribute("data-selected", "11703");
});

test("review: a file list is named as ruling 3 gives it, without its + or –", async ({
  page,
}) => {
  await openMap(page, "?sources=1");
  const entry = drawer(page).locator('[data-source="a3-mesh-blocks"]');
  const summary = entry.locator("summary");
  await expect(summary).toHaveAccessibleName("Files and checksums (8)");
  await summary.click();
  await expect(summary).toHaveAccessibleName("Files and checksums (8)");
});

test("review: switching tabs shows the new tab from its top", async ({
  page,
}) => {
  await openMap(page, "?sources=1");
  await expect(drawer(page)).toBeVisible();
  await body(page).evaluate((el) => (el.scrollTop = 600));
  await tab(page, "Where the map bends the truth").click();
  await expect(drawer(page)).toHaveAttribute("data-tab", "bends");
  expect(await body(page).evaluate((el) => el.scrollTop)).toBe(0);
});

test("review: if the drawer's code fails to load, the map stays", async ({
  page,
}, info) => {
  test.skip(isPhone(info), "one check is enough");
  const map = await openMap(page, "?r=11703");
  // Every script asked for from now on fails, as after a redeploy or with the network gone.
  await page.route("**/*.js", (route) => route.abort());
  await page.setViewportSize({ width: 1440, height: 900 });
  await railButton(page).click();
  await page.waitForTimeout(800);
  await expect(drawer(page)).toHaveCount(0);
  await expect(map).toBeVisible();
  await expect(panel(page)).toBeVisible();
  // The rail's button still opens nothing, and the page still answers.
  await expect(railButton(page)).toBeVisible();
});
