// Session 5.3c's acceptance rows 1 to 8, on the built site: a region page looks the same before and
// after its script runs, on a phone as on a desktop (rulings 1 to 4), and the pill's legend card is
// never taller than its room (ruling 5). Every row sets the window's size, so every row runs on the
// desktop project only (shared ruling 13). Row 9 is the hand-off.
import {
  expect,
  test,
  type Browser,
  type Page,
  type TestInfo,
} from "@playwright/test";
import { isPhone, mapRoot, settle, viewText } from "./map-helpers";

type Edges = { top: number; right: number; bottom: number; left: number };
type Boxes = Record<string, Edges | null>;

const SYDNEY = "/r/sydney-inner-city";
const AUGUSTA = "/r/augusta-margaret-river-busselton";
const PHONE = { width: 390, height: 844 };
const SIDEWAYS = { width: 888, height: 378 };

const desktopOnly = (info: TestInfo) =>
  test.skip(isPhone(info), "a row that sets the window's size");

/**
 * "The boxes" of the rows, read in one evaluate once every animation has finished (the panel's
 * `rise` and the sheet's `sheet-rise` move what they animate). The pill is not among them (ruling 2).
 */
async function boxes(page: Page): Promise<Boxes> {
  await page.evaluate(() =>
    Promise.all(document.getAnimations().map((a) => a.finished)),
  );
  return page.evaluate(() => {
    const edges = (el: Element | null) => {
      if (!el || el.getClientRects().length === 0) return null;
      const r = el.getBoundingClientRect();
      return { top: r.top, right: r.right, bottom: r.bottom, left: r.left };
    };
    const panel = document.querySelector("[data-testid=panel]");
    return {
      chips: edges(document.querySelector("[data-testid=chips]")),
      panel: edges(panel),
      badge: edges(panel?.querySelector("[data-testid=badge]") ?? null),
      summary: edges(panel?.querySelector("details > summary") ?? null),
      traits: edges(
        panel?.querySelector("[data-testid=panel-body] > ul") ?? null,
      ),
      yields: edges(panel?.querySelector(".sheet-yields") ?? null),
    };
  });
}

function expectEqual(actual: Boxes, expected: Boxes, label: string) {
  for (const name of Object.keys(expected)) {
    const a = actual[name];
    const e = expected[name];
    // Absent from both is equal: the chips from 1,280 px wide, the traits of a region with none.
    // (boxesWithoutScript holds that the rest are shown.)
    if (a === null && e === null) continue;
    expect(e, `${label}: ${name} is shown in the first`).not.toBeNull();
    expect(a, `${label}: ${name} is shown in the second`).not.toBeNull();
    for (const edge of ["top", "right", "bottom", "left"] as const)
      expect(
        Math.abs(a![edge] - e![edge]),
        `${label}: ${name}'s ${edge} is ${a![edge]}, not ${e![edge]}`,
      ).toBeLessThanOrEqual(1);
  }
}

/** The sign after "Why this badge": "+" for a closed block (ruling 3). */
const whySign = (page: Page) =>
  page
    .getByTestId("panel")
    .locator("summary")
    .evaluate((el) => getComputedStyle(el, "::after").content);

/** The boxes of a page as built, in a context with JavaScript off. */
async function boxesWithoutScript(
  browser: Browser,
  path: string,
  size: { width: number; height: number },
): Promise<Boxes> {
  const context = await browser.newContext({
    javaScriptEnabled: false,
    viewport: size,
  });
  const page = await context.newPage();
  await page.goto(path);
  await expect(page.getByTestId("panel")).toBeVisible();
  const b = await boxes(page);
  await context.close();
  for (const name of ["chips", "panel", "badge", "summary", "yields"])
    expect(b[name], `${name} is shown as built`).not.toBeNull();
  return b;
}

/** The page with its script, once the map has settled. */
async function openSettled(page: Page, path: string) {
  await page.goto(path);
  await expect(mapRoot(page)).toHaveAttribute("data-ready", "true", {
    timeout: 15_000,
  });
  await settle(page);
}

test("acceptance row 1: a phone, script off and on", async ({
  page,
  browser,
}, info) => {
  desktopOnly(info);
  const off = await boxesWithoutScript(browser, SYDNEY, PHONE);
  await page.setViewportSize(PHONE);
  await openSettled(page, SYDNEY);
  const on = await boxes(page);
  expectEqual(on, off, "script on against script off");
  for (const b of [off, on])
    expect(b.chips!.right - b.chips!.left).toBeGreaterThan(PHONE.width / 2);
  expect(await whySign(page)).toBe('"+"');
});

test("acceptance row 2: while the site files are held back", async ({
  page,
  browser,
}, info) => {
  desktopOnly(info);
  const off = await boxesWithoutScript(browser, SYDNEY, PHONE);
  await page.setViewportSize(PHONE);
  let release!: () => void;
  const released = new Promise<void>((r) => (release = r));
  let asked!: () => void;
  const firstAsk = new Promise<void>((r) => (asked = r));
  await page.route("**/*.v1.json", async (route) => {
    asked();
    await released;
    await route.continue();
  });
  await page.goto(SYDNEY);
  // 6.1d, ruling 5: the page's early script (6.3a-2, ruling 1) asks for the first stage before the
  // site's script runs, so the sign that the script has run is the map element's `data-mounted`, set
  // as the page mounts.
  await Promise.all([
    firstAsk,
    expect(mapRoot(page)).toHaveAttribute("data-mounted", "true"),
  ]);
  await settle(page);
  expectEqual(await boxes(page), off, "files held against script off");
  release();
  await expect(mapRoot(page)).toHaveAttribute("data-ready", "true", {
    timeout: 15_000,
  });
  await settle(page);
  expectEqual(await boxes(page), off, "files in against script off");
});

test("acceptance row 3: the panel is kept, on a phone", async ({
  page,
}, info) => {
  desktopOnly(info);
  await page.setViewportSize(PHONE);
  await page.addInitScript(() => {
    const w = window as unknown as {
      __watch: {
        removed: number;
        sheetRise: number;
        riseAgain: number;
      };
    };
    const watch = { removed: 0, sheetRise: 0, riseAgain: 0 };
    w.__watch = watch;
    const ended = new WeakSet<EventTarget>();
    const isPanel = (n: Node) =>
      n instanceof Element &&
      (n.matches("[data-testid=panel]") ||
        !!n.querySelector("[data-testid=panel]"));
    new MutationObserver((records) => {
      for (const r of records)
        for (const n of r.removedNodes) if (isPanel(n)) watch.removed++;
    }).observe(document, { childList: true, subtree: true });
    document.addEventListener(
      "animationstart",
      (e) => {
        if (e.animationName === "sheet-rise") watch.sheetRise++;
        if (e.animationName === "rise" && e.target && ended.has(e.target))
          watch.riseAgain++;
      },
      true,
    );
    document.addEventListener(
      "animationend",
      (e) => {
        if (e.animationName === "rise" && e.target) ended.add(e.target);
      },
      true,
    );
  });
  await openSettled(page, SYDNEY);
  await page.evaluate(() =>
    Promise.all(document.getAnimations().map((a) => a.finished)),
  );
  const watch = () =>
    page.evaluate(
      () =>
        (
          window as unknown as {
            __watch: { removed: number; sheetRise: number; riseAgain: number };
          }
        ).__watch,
    );
  const before = await watch();
  expect(before.removed, "a panel element was removed").toBe(0);
  expect(before.sheetRise, "sheet-rise starts").toBeLessThanOrEqual(1);
  expect(before.riseAgain, "rise started again on an element").toBe(0);

  // A real change of arrangement still mounts the panel afresh, at the right (5.1c).
  await page.setViewportSize(SIDEWAYS);
  const panel = page.getByTestId("panel");
  await expect(panel).toHaveAttribute("data-sheet", "");
  await expect.poll(async () => (await watch()).removed).toBeGreaterThan(0);
  const box = (await panel.boundingBox())!;
  expect(Math.abs(box.x + box.width - SIDEWAYS.width)).toBeLessThanOrEqual(1);
  expect(Math.abs(box.width - 344)).toBeLessThanOrEqual(1);
  expect(Math.abs(box.y - 48)).toBeLessThanOrEqual(1);
});

test.describe("acceptance row 4: Why this badge on a phone before the script", () => {
  test.use({ javaScriptEnabled: false, viewport: PHONE });
  test("the summary shows, no condition does, and the yields start inside the window", async ({
    page,
  }, info) => {
    desktopOnly(info);
    await page.goto(SYDNEY);
    const panel = page.getByTestId("panel");
    await expect(panel).toBeVisible();
    await page.evaluate(() =>
      Promise.all(document.getAnimations().map((a) => a.finished)),
    );
    await expect(panel.locator("summary")).toHaveText("Why this badge");
    await expect(panel.locator("summary")).toBeVisible();
    expect(await whySign(page)).toBe('"+"');
    const checks = panel.getByTestId("check");
    expect(await checks.count()).toBeGreaterThan(0);
    for (const c of await checks.all()) await expect(c).toBeHidden();
    const yields = (await panel.locator(".sheet-yields").boundingBox())!;
    expect(yields.y).toBeGreaterThanOrEqual(0);
    expect(yields.y).toBeLessThan(PHONE.height);
  });
});

for (const size of [
  { width: 1440, height: 900 },
  { width: 1024, height: 768 },
])
  test(`acceptance row 5: ${size.width} × ${size.height} is not changed`, async ({
    page,
    browser,
  }, info) => {
    desktopOnly(info);
    const context = await browser.newContext({
      javaScriptEnabled: false,
      viewport: size,
    });
    const offPage = await context.newPage();
    await offPage.goto(SYDNEY);
    const offPanel = offPage.getByTestId("panel");
    await expect(offPanel).toBeVisible();
    const off = await boxes(offPage);
    await expect(offPanel.getByTestId("check").first()).toBeVisible();
    expect(await offPanel.getByTestId("check").count()).toBe(2);
    for (const c of await offPanel.getByTestId("check").all())
      await expect(c).toBeVisible();
    await context.close();

    await page.setViewportSize(size);
    await openSettled(page, SYDNEY);
    expectEqual(await boxes(page), off, "script on against script off");
    const checks = page.getByTestId("panel").getByTestId("check");
    expect(await checks.count()).toBe(2);
    for (const c of await checks.all()) await expect(c).toBeVisible();
  });

test("acceptance row 6: a long name", async ({ page, browser }, info) => {
  desktopOnly(info);
  const off = await boxesWithoutScript(browser, AUGUSTA, PHONE);
  await page.setViewportSize(PHONE);
  await openSettled(page, AUGUSTA);
  const on = await boxes(page);
  expectEqual(on, off, "script on against script off");
  for (const b of [off, on])
    expect(b.chips!.right - b.chips!.left).toBeGreaterThan(PHONE.width / 2);
});

/** The card, and the element inside it (or the card) that scrolls, if any: in one evaluate. */
async function cardScroll(page: Page) {
  return page.evaluate(() => {
    const card = document.getElementById("legend")!;
    const scrollers = [card, ...card.querySelectorAll("*")].filter((el) => {
      const y = getComputedStyle(el).overflowY;
      return (
        (y === "auto" || y === "scroll") && el.scrollHeight > el.clientHeight
      );
    });
    return {
      card: {
        scrollHeight: card.scrollHeight,
        clientHeight: card.clientHeight,
      },
      scrollers: scrollers.length,
    };
  });
}

async function openBadgesCard(page: Page, path: string) {
  await openSettled(page, path);
  await page.getByRole("button", { name: "Legend", exact: true }).click();
  const card = page.getByRole("region", { name: "Legend" });
  await expect(card).toBeVisible();
  await expect(card.getByRole("list", { name: "Badges" })).toBeVisible();
  return card;
}

test("acceptance row 7: the legend card in a short window", async ({
  page,
}, info) => {
  desktopOnly(info);
  await page.setViewportSize(SIDEWAYS);
  const card = await openBadgesCard(page, "/?r=11703&layer=badges");
  const chips = (await page.getByTestId("chips").boundingBox())!;
  const box = (await card.boundingBox())!;
  expect(box.y).toBeGreaterThanOrEqual(chips.y + chips.height - 0.5);

  // The body scrolls, and scrolled to its end the last badge's row is inside the card, while the
  // heading line and the Close button stay where they were.
  const heading = card.locator("h3").first();
  const close = page.getByRole("button", { name: "Close legend", exact: true });
  const headingAtTop = (await heading.boundingBox())!;
  const closeAtTop = (await close.boundingBox())!;
  const end = await page.evaluate(() => {
    const card = document.getElementById("legend")!;
    const scroller = [card, ...card.querySelectorAll<HTMLElement>("*")].find(
      (el) => {
        const y = getComputedStyle(el).overflowY;
        return (
          (y === "auto" || y === "scroll") && el.scrollHeight > el.clientHeight
        );
      },
    );
    if (!scroller) return null;
    scroller.scrollTop = scroller.scrollHeight;
    // The grid fills its columns first: the lowest row, not the last in the list, is the end.
    const rows = [...card.querySelectorAll("ul[aria-label=Badges] > li")];
    const last = rows
      .map((r) => r.getBoundingClientRect())
      .reduce((a, b) => (b.bottom > a.bottom ? b : a));
    const c = card.getBoundingClientRect();
    return {
      inside: last.top >= c.top - 0.5 && last.bottom <= c.bottom + 0.5,
    };
  });
  expect(end, "something in the card scrolls").not.toBeNull();
  expect(end!.inside, "the last badge's row is inside the card").toBe(true);
  for (const [now, then] of [
    [(await heading.boundingBox())!, headingAtTop],
    [(await close.boundingBox())!, closeAtTop],
  ]) {
    expect(Math.abs(now.y - then.y)).toBeLessThanOrEqual(1);
    expect(Math.abs(now.x - then.x)).toBeLessThanOrEqual(1);
  }

  // A wheel turn over the card scrolls the card and not the map.
  await page.evaluate(() => {
    const card = document.getElementById("legend")!;
    for (const el of [card, ...card.querySelectorAll<HTMLElement>("*")])
      el.scrollTop = 0;
  });
  const view = await viewText(page);
  const scrolledBefore = await page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>("#legend, #legend *")].reduce(
      (n, el) => n + el.scrollTop,
      0,
    ),
  );
  await page.mouse.move(box.x + box.width / 2, box.y + box.height * 0.6);
  await page.mouse.wheel(0, 120);
  await expect
    .poll(() =>
      page.evaluate(() =>
        [
          ...document.querySelectorAll<HTMLElement>("#legend, #legend *"),
        ].reduce((n, el) => n + el.scrollTop, 0),
      ),
    )
    .toBeGreaterThan(scrolledBefore);
  await settle(page);
  expect(await viewText(page)).toEqual(view);

  // The Close button is inside the window and closes the card.
  const c = (await close.boundingBox())!;
  expect(c.y).toBeGreaterThanOrEqual(0);
  expect(c.x).toBeGreaterThanOrEqual(0);
  expect(c.y + c.height).toBeLessThanOrEqual(SIDEWAYS.height);
  expect(c.x + c.width).toBeLessThanOrEqual(SIDEWAYS.width);
  // The heading line is inside the window too, and below the chips.
  const h = (await heading.boundingBox())!;
  expect(h.y).toBeGreaterThanOrEqual(chips.y + chips.height - 0.5);
  await close.click();
  await expect(card).toBeHidden();
});

for (const size of [PHONE, { width: 1024, height: 768 }])
  test(`acceptance row 8: the legend card where it fits (${size.width} × ${size.height})`, async ({
    page,
  }, info) => {
    desktopOnly(info);
    await page.setViewportSize(size);
    await openBadgesCard(page, "/?layer=badges");
    const s = await cardScroll(page);
    expect(s.card.scrollHeight).toBe(s.card.clientHeight);
    expect(s.scrollers, "nothing in the card scrolls").toBe(0);
  });

/**
 * The padding box of the box in the card that scrolls (its clip edge, the scrollbar left out), the
 * card's own padding box, and the boxes of what is checked against them: in one evaluate.
 */
async function clipEdges(page: Page) {
  return page.evaluate(() => {
    const card = document.getElementById("legend")!;
    const scroller = [...card.querySelectorAll<HTMLElement>("*")].find((el) =>
      /^(auto|scroll)$/.test(getComputedStyle(el).overflowY),
    );
    const padding = (el: HTMLElement) => {
      const r = el.getBoundingClientRect();
      const left = r.left + el.clientLeft;
      const top = r.top + el.clientTop;
      return {
        left,
        top,
        right: left + el.clientWidth,
        bottom: top + el.clientHeight,
      };
    };
    const buttons = [...card.querySelectorAll("button")]
      .filter((b) => b.getAttribute("aria-label") !== "Close legend")
      .map((b) => {
        const r = b.getBoundingClientRect();
        return {
          name: (b.textContent ?? "").trim() || b.getAttribute("aria-label"),
          left: r.left,
          top: r.top,
          right: r.right,
          bottom: r.bottom,
        };
      });
    const texts: Record<string, number> = {};
    const walker = document.createTreeWalker(card, NodeFilter.SHOW_TEXT);
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      const range = document.createRange();
      range.selectNodeContents(n);
      texts[(n.textContent ?? "").trim()] = range.getBoundingClientRect().right;
    }
    return {
      scroller: scroller ? padding(scroller) : null,
      card: padding(card),
      buttons,
      texts,
    };
  });
}

for (const size of [{ width: 1024, height: 768 }, PHONE])
  for (const layer of ["badges", "hazards"])
    test(`acceptance row 10: a focus ring is whole (${layer}, ${size.width} × ${size.height})`, async ({
      page,
    }, info) => {
      desktopOnly(info);
      await page.setViewportSize(size);
      await openSettled(page, `/?layer=${layer}`);
      await page.getByRole("button", { name: "Legend", exact: true }).click();
      await expect(page.getByRole("region", { name: "Legend" })).toBeVisible();
      const e = await clipEdges(page);
      expect(e.scroller, "something in the card scrolls").not.toBeNull();
      expect(e.buttons.length).toBeGreaterThan(1);
      const clip = e.scroller!;
      for (const b of e.buttons) {
        expect(b.left - 3, `${b.name}: left`).toBeGreaterThanOrEqual(
          clip.left - 0.01,
        );
        expect(b.top - 3, `${b.name}: top`).toBeGreaterThanOrEqual(
          clip.top - 0.01,
        );
        expect(b.right + 3, `${b.name}: right`).toBeLessThanOrEqual(
          clip.right + 0.01,
        );
        expect(b.bottom + 3, `${b.name}: bottom`).toBeLessThanOrEqual(
          clip.bottom + 0.01,
        );
      }
    });

test("acceptance row 11: a long badge name on a narrow phone", async ({
  page,
}, info) => {
  desktopOnly(info);
  await page.setViewportSize({ width: 320, height: 568 });
  await openBadgesCard(page, "/?layer=badges");
  const e = await clipEdges(page);
  expect(e.scroller, "something in the card scrolls").not.toBeNull();
  expect(Math.abs(e.scroller!.left - e.card.left)).toBeLessThanOrEqual(0.5);
  expect(Math.abs(e.scroller!.right - e.card.right)).toBeLessThanOrEqual(0.5);
  expect(e.texts["Retirement Coast"]).toBeDefined();
  expect(e.texts["Retirement Coast"]).toBeLessThanOrEqual(
    e.scroller!.right + 0.01,
  );
});

test("acceptance row 10: a focus ring is whole as Tab walks the scrolled card", async ({
  page,
}, info) => {
  desktopOnly(info);
  await page.setViewportSize(SIDEWAYS);
  const card = await openBadgesCard(page, "/?r=11703&layer=badges");
  const link = card.getByTestId("note-line").getByRole("button");
  const linkName = ((await link.textContent()) ?? "").trim();
  // The Close button comes before the body: one Tab from it reaches the first badge.
  await page.getByRole("button", { name: "Close legend", exact: true }).focus();
  const seen: string[] = [];
  for (let i = 0; i < 40; i++) {
    await page.keyboard.press("Tab");
    // The browser's scroll into view is done by the next frame.
    await page.evaluate(
      () => new Promise((r) => requestAnimationFrame(() => r(null))),
    );
    const at = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement | null;
      const cardEl = document.getElementById("legend")!;
      if (!el || !cardEl.contains(el)) return null;
      const scroller = [...cardEl.querySelectorAll<HTMLElement>("*")].find(
        (e) => /^(auto|scroll)$/.test(getComputedStyle(e).overflowY),
      )!;
      const r = scroller.getBoundingClientRect();
      const top = r.top + scroller.clientTop;
      const left = r.left + scroller.clientLeft;
      const b = el.getBoundingClientRect();
      return {
        name: (el.textContent ?? "").trim(),
        ok:
          b.left - 3 >= left - 0.01 &&
          b.top - 3 >= top - 0.01 &&
          b.right + 3 <= left + scroller.clientWidth + 0.01 &&
          b.bottom + 3 <= top + scroller.clientHeight + 0.01,
        box: [b.top, b.bottom, top, top + scroller.clientHeight],
      };
    });
    if (!at) break;
    seen.push(at.name);
    expect(at.ok, `${at.name}: ${at.box.join(", ")}`).toBe(true);
    if (at.name === linkName) break;
  }
  expect(seen[0]).toBe("FIFO Outpost");
  expect(seen[seen.length - 1]).toBe(linkName);
});

// Ruling 9: in any font the Badges list stays inside the card, and a name too long for its column
// breaks onto a second line. A wider font is made by letter spacing the test adds, so nothing here
// depends on the font this machine draws with.
async function badgesFit(page: Page) {
  return page.evaluate(() => {
    const card = document.getElementById("legend")!;
    const s = getComputedStyle(card);
    const c = card.getBoundingClientRect();
    const right =
      c.right - parseFloat(s.borderRightWidth) - parseFloat(s.paddingRight);
    const left =
      c.left + parseFloat(s.borderLeftWidth) + parseFloat(s.paddingLeft);
    const scroller = [...card.querySelectorAll<HTMLElement>("*")].find((e) =>
      /^(auto|scroll)$/.test(getComputedStyle(e).overflowY),
    );
    const buttons = [
      ...card.querySelectorAll<HTMLElement>("ul[aria-label=Badges] button"),
    ].map((b) => {
      const r = b.getBoundingClientRect();
      return {
        name: (b.textContent ?? "").trim(),
        left: r.left,
        right: r.right,
        top: r.top,
        bottom: r.bottom,
        height: r.height,
      };
    });
    return {
      left,
      right,
      scroll: scroller
        ? { width: scroller.scrollWidth, client: scroller.clientWidth }
        : null,
      buttons,
    };
  });
}

for (const size of [
  { width: 1024, height: 768 },
  PHONE,
  { width: 320, height: 568 },
])
  for (const wide of [false, true])
    test(`acceptance row 12: a badge name wraps (${size.width} × ${size.height}${wide ? ", wider text" : ""})`, async ({
      page,
    }, info) => {
      desktopOnly(info);
      await page.setViewportSize(size);
      await openBadgesCard(page, "/?layer=badges");
      if (wide)
        await page.addStyleTag({
          content: "#legend { letter-spacing: 1.5px; }",
        });
      const f = await badgesFit(page);
      expect(f.buttons.length).toBeGreaterThan(1);
      for (const b of f.buttons) {
        expect(b.left, `${b.name}: left`).toBeGreaterThanOrEqual(f.left - 0.5);
        expect(b.right, `${b.name}: right`).toBeLessThanOrEqual(f.right + 0.5);
      }
      expect(f.scroll, "something in the card scrolls").not.toBeNull();
      expect(f.scroll!.width, "no sideways scroll").toBe(f.scroll!.client);
      if (wide && size.width === 320) {
        const heights = f.buttons.map((b) => b.height);
        expect(Math.max(...heights)).toBeGreaterThan(Math.min(...heights) + 1);
        // A column is the buttons that share a left edge, top to bottom.
        const columns = new Map<number, typeof f.buttons>();
        for (const b of f.buttons) {
          const key = Math.round(b.left);
          columns.set(key, [...(columns.get(key) ?? []), b]);
        }
        for (const col of columns.values()) {
          col.sort((a, b) => a.top - b.top);
          for (let i = 1; i < col.length; i++)
            expect(
              col[i - 1].bottom,
              `${col[i - 1].name} over ${col[i].name}`,
            ).toBeLessThanOrEqual(col[i].top + 0.5);
        }
      }
    });
