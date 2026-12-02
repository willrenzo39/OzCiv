// Session 4.2f's acceptance rows 1 to 5 and 7, on the built site: the pill's legend card closes on a tap
// or a click on the map (ruling 1) and on its own close button (ruling 2). Rows that set the
// window's size run on the desktop project only; touch rows on the phone project only. Row 6 is the
// earlier tests passing unedited and `npm run shots` leaving `reports/renderer/` unchanged.
import { expect, test, type Page } from "@playwright/test";
import { hexCentre } from "../src/lib/hex";
import {
  data,
  hexUnder,
  mapRoot,
  mapState,
  openMap,
  Pointer,
  settle,
} from "./map-helpers";

type Point = { x: number; y: number };
type Box = { x: number; y: number; width: number; height: number };

const legend = (page: Page) => page.getByRole("region", { name: "Legend" });
const pillStrip = (page: Page) =>
  page.getByRole("button", { name: "Legend", exact: true });
const closeButton = (page: Page) =>
  page.getByRole("button", { name: "Close legend", exact: true });

/** Whether the map element is what a pointer at this page point would reach. */
async function mapTakes(page: Page, p: Point): Promise<boolean> {
  return page.evaluate(
    ([x, y]) => !!document.elementFromPoint(x, y)?.closest("[data-testid=map]"),
    [p.x, p.y],
  );
}

/**
 * The land hex nearest the map element's upper middle whose centre the map takes, with every
 * control (the open card included) where it is now, and the code of its region.
 */
async function clearLand(page: Page): Promise<{ at: Point; code: string }> {
  const box = (await mapRoot(page).boundingBox())!;
  const aim = { x: box.x + box.width / 2, y: box.y + box.height * 0.4 };
  const candidates: { id: number; p: Point; d: number }[] = [];
  for (let id = 0; id < data.hexes.count; id++) {
    if (data.hexes.region[id] < 0) continue;
    const p = await onPageCached(page, id, box);
    candidates.push({ id, p, d: Math.hypot(p.x - aim.x, p.y - aim.y) });
  }
  candidates.sort((a, b) => a.d - b.d);
  for (const c of candidates.slice(0, 200)) {
    if ((await hexUnder(page, c.p.x, c.p.y)) !== c.id) continue;
    if (!(await mapTakes(page, c.p))) continue;
    return {
      at: c.p,
      code: data.regions.regions[data.hexes.region[c.id]].code,
    };
  }
  throw new Error("no land hex clear of the controls");
}

/** Where a hex's centre is on the page, from the map's attributes read once per search. */
let cachedState: { s: number; cx: number; cy: number } | null = null;
async function onPageCached(page: Page, id: number, box: Box): Promise<Point> {
  if (!cachedState) cachedState = await mapState(page);
  const st = cachedState;
  const c = hexCentre(data.hexes.q[id], data.hexes.r[id]);
  return {
    x: (c.x - st.cx) * st.s + box.x + box.width / 2,
    y: (c.y - st.cy) * st.s + box.y + box.height / 2,
  };
}

/** A point in the map element's top right where there is no land hex and the map takes it. */
async function clearSea(page: Page): Promise<Point> {
  const box = (await mapRoot(page).boundingBox())!;
  for (let fy = 0.2; fy < 0.6; fy += 0.05) {
    for (let fx = 0.95; fx > 0.5; fx -= 0.05) {
      const p = { x: box.x + box.width * fx, y: box.y + box.height * fy };
      const hex = await hexUnder(page, p.x, p.y);
      if (hex >= 0 && data.hexes.region[hex] >= 0) continue;
      if (await mapTakes(page, p)) return p;
    }
  }
  throw new Error("no sea point clear of the controls");
}

async function openCard(page: Page, pointer?: Pointer) {
  if (pointer) {
    const b = (await pillStrip(page).boundingBox())!;
    await pointer.click(b.x + b.width / 2, b.y + b.height / 2);
  } else await pillStrip(page).click();
  await expect(legend(page)).toBeVisible();
  await expect(pillStrip(page)).toHaveAttribute("aria-expanded", "true");
}

async function expectClosed(page: Page) {
  await expect(legend(page)).toBeHidden();
  await expect(pillStrip(page)).toHaveAttribute("aria-expanded", "false");
}

test.beforeEach(() => {
  cachedState = null;
});

test.describe("desktop project: sets the window's size", () => {
  test.skip(({ isMobile }) => isMobile, "sets the window's size itself");

  test("acceptance row 1: a click on the map closes the card and does nothing else", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1024, height: 768 });
    const map = await openMap(page, "?layer=gold");
    await openCard(page);
    const { at, code } = await clearLand(page);
    const s = (await mapState(page)).s;

    // The closing click selects nothing; the next click, straight after, selects and does not
    // count as the second of a double click.
    const t0 = Date.now();
    await page.mouse.click(at.x, at.y);
    const afterFirst = await map.getAttribute("data-selected");
    await page.mouse.click(at.x, at.y);
    const gap = Date.now() - t0;
    expect(afterFirst, "the closing click selects nothing").toBe("");
    // Inside the 300 ms double click window, or the check below would prove nothing.
    expect(gap).toBeLessThan(300);
    await expectClosed(page);
    await expect(map).toHaveAttribute("data-selected", code);
    await settle(page);
    expect((await mapState(page)).s).toBe(s);

    // With a region selected, a closing click on the sea leaves the selection.
    await openMap(page, "?layer=gold&r=11703");
    cachedState = null;
    await openCard(page);
    const sea = await clearSea(page);
    await page.mouse.click(sea.x, sea.y);
    await expectClosed(page);
    await settle(page);
    await expect(map).toHaveAttribute("data-selected", "11703");
  });

  test("ruling 1: a click before the card opened does not pair with the click after it closes", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1024, height: 768 });
    await openMap(page, "?layer=gold");
    await openCard(page);
    const { at } = await clearLand(page);
    const b = (await pillStrip(page).boundingBox())!;
    const strip = { x: b.x + b.width / 2, y: b.y + b.height / 2 };
    await pillStrip(page).click();
    await expectClosed(page);
    const s = (await mapState(page)).s;

    // Select, open the card, close it with a click on the same point, click again: four clicks
    // inside one double click window. The last must not pair with the first.
    const t0 = Date.now();
    await page.mouse.click(at.x, at.y);
    await page.mouse.click(strip.x, strip.y);
    await page.waitForFunction(
      () =>
        document
          .querySelector("[aria-controls=legend]")
          ?.getAttribute("aria-expanded") === "true",
      undefined,
      { polling: 5 },
    );
    await page.mouse.click(at.x, at.y);
    await page.mouse.click(at.x, at.y);
    const gap = Date.now() - t0;
    expect(gap, "the four clicks fit in the double click window").toBeLessThan(
      300,
    );
    await expectClosed(page);
    // 5.1f, ruling 11: the first click opened the panel, so the map is sliding and the last click
    // lands on whatever the slide has brought under the point; s alone says it did not pair.
    await settle(page);
    expect((await mapState(page)).s).toBe(s);
  });

  test("acceptance row 3: a drag and the wheel leave the card open", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1024, height: 768 });
    await openMap(page, "?layer=gold");
    await openCard(page);
    const box = (await mapRoot(page).boundingBox())!;
    const mid = { x: box.x + box.width / 2, y: box.y + box.height * 0.4 };
    expect(await mapTakes(page, mid)).toBe(true);

    const before = await mapState(page);
    await new Pointer(page, false).drag(
      { x: mid.x + 40, y: mid.y },
      { x: mid.x - 40, y: mid.y },
    );
    await settle(page);
    const panned = await mapState(page);
    expect(panned.cx - before.cx).toBeCloseTo(80 / before.s, 1);
    await expect(legend(page)).toBeVisible();

    await page.mouse.move(mid.x, mid.y);
    await page.mouse.wheel(0, -300);
    await settle(page);
    expect((await mapState(page)).s).not.toBe(panned.s);
    await expect(legend(page)).toBeVisible();
    await expect(pillStrip(page)).toHaveAttribute("aria-expanded", "true");
  });

  for (const [width, height] of [
    [1024, 768],
    [390, 844],
  ] as const) {
    test(`acceptance row 4: the close button at ${width} × ${height}`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height });
      await openMap(page, "?layer=gold");
      await openCard(page);
      await expect(closeButton(page)).toHaveCount(1);
      await expect(closeButton(page)).toBeVisible();
      const b = (await closeButton(page).boundingBox())!;
      const card = (await legend(page).boundingBox())!;
      expect(b.width).toBeCloseTo(36, 0);
      expect(b.height).toBeCloseTo(36, 0);
      // Its top right corner on the card's box moved in by the 2 px edge.
      expect(
        Math.abs(b.x + b.width - (card.x + card.width - 2)),
      ).toBeLessThanOrEqual(1);
      expect(Math.abs(b.y - (card.y + 2))).toBeLessThanOrEqual(1);

      await closeButton(page).click();
      await expectClosed(page);
      await expect(pillStrip(page)).toBeFocused();
    });
  }

  test("acceptance row 4: no close button on the desktop", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await openMap(page, "?layer=gold");
    await expect(legend(page)).toBeVisible();
    await expect(closeButton(page)).toBeHidden();
  });

  const CASES = [
    "?layer=terrain",
    "?layer=gold",
    "?layer=food",
    "?layer=production",
    "?layer=science",
    "?layer=housing",
    "?layer=population",
    "?layer=hazards&hz=cyclones",
    "?layer=hazards&hz=fire",
    "?layer=hazards&hz=declared",
    "?layer=badges",
    "?layer=badges&badge=mining_hub",
  ];

  /** The Hazards buttons' widths, in the card's order, on the page as it is now. */
  /** The Hazards buttons' widths, in the card's order, on the page as it is now. */
  const hazardWidths = (page: Page) =>
    legend(page)
      .locator("button[aria-pressed]")
      .evaluateAll((els) =>
        els
          .filter((e) => e.closest("ul") === null)
          .map((e) => e.getBoundingClientRect().width),
      );

  for (const [width, height] of [
    [1024, 768],
    [390, 844],
    [360, 740],
  ] as const) {
    test(`acceptance row 5: nothing sits under the close button at ${width} × ${height}`, async ({
      page,
    }) => {
      // Twelve page loads (fifteen at 1,024), each allowed 15 s for its first frame (map-helpers.ts).
      test.setTimeout(300_000);

      // The desktop card is as wide as the compact one: its Hazards buttons are the measure.
      const desktopWidths = new Map<string, number[]>();
      if (width === 1024) {
        await page.setViewportSize({ width: 1280, height: 768 });
        for (const query of CASES.filter((q) => q.includes("hazards"))) {
          await openMap(page, query);
          desktopWidths.set(query, await hazardWidths(page));
        }
      }

      await page.setViewportSize({ width, height });
      for (const query of CASES) {
        await openMap(page, query);
        await openCard(page);
        const result = await page.evaluate(() => {
          const card = document.querySelector<HTMLElement>(
            "section[aria-label=Legend]",
          )!;
          const close = [...card.querySelectorAll("button")].find(
            (b) => b.getAttribute("aria-label") === "Close legend",
          );
          if (!close) return { error: "no close button" };
          const c = close.getBoundingClientRect();
          const meets = (r: DOMRect) =>
            r.width > 0 &&
            r.height > 0 &&
            r.left < c.right - 0.01 &&
            r.right > c.left + 0.01 &&
            r.top < c.bottom - 0.01 &&
            r.bottom > c.top + 0.01;
          const buttons = [...card.querySelectorAll("button")]
            .filter((b) => b !== close)
            .filter((b) => meets(b.getBoundingClientRect()))
            .map((b) => b.textContent ?? "");
          // Every line of text in the card, from a Range over each text node.
          const texts: string[] = [];
          const walker = document.createTreeWalker(card, NodeFilter.SHOW_TEXT);
          for (let n = walker.nextNode(); n; n = walker.nextNode()) {
            if (!n.textContent?.trim()) continue;
            const range = document.createRange();
            range.selectNodeContents(n);
            if ([...range.getClientRects()].some(meets))
              texts.push(n.textContent.trim());
          }
          // Everything but the heading starts at or below the button's bottom edge.
          const h3 = card.querySelector("h3")!;
          const above = [...card.children]
            .filter((e) => e !== close && e !== h3)
            .filter((e) => e.getBoundingClientRect().top < c.bottom - 0.01)
            .map((e) => e.tagName + ": " + (e.textContent ?? "").slice(0, 30));
          // On Hazards, the buttons' row is as wide as the card's content box.
          const hz = [...card.querySelectorAll("button[aria-pressed]")].filter(
            (b) => b.closest("ul") === null,
          );
          let rowFits = true;
          if (hz.length) {
            const st = getComputedStyle(card);
            const content =
              card.clientWidth -
              parseFloat(st.paddingLeft) -
              parseFloat(st.paddingRight);
            const row = hz[0].parentElement!.getBoundingClientRect();
            rowFits = Math.abs(row.width - content) <= 0.5;
          }
          const hit = document.elementFromPoint(
            c.left + c.width / 2,
            c.top + c.height / 2,
          );
          return {
            buttons,
            texts,
            above,
            rowFits,
            middleIsButton: !!hit && hit.closest("button") === close,
          };
        });
        expect.soft(result, query).toEqual({
          buttons: [],
          texts: [],
          above: [],
          rowFits: true,
          middleIsButton: true,
        });
        const desktop = desktopWidths.get(query);
        if (desktop) {
          const here = await hazardWidths(page);
          expect.soft(here.length, query).toBe(3);
          here.forEach((w, i) =>
            expect
              .soft(Math.abs(w - desktop[i]), `${query} button ${i}`)
              .toBeLessThanOrEqual(1),
          );
        }
      }
    });
  }

  test("acceptance row 7: the focus goes to the strip when the card closes with the focus inside it", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1024, height: 768 });
    const map = await openMap(page, "?layer=hazards");
    const cyclones = legend(page).getByRole("button", {
      name: "Cyclones",
      exact: true,
    });

    // Esc with the focus on a Hazards button.
    await openCard(page);
    await cyclones.focus();
    await page.keyboard.press("Escape");
    await expectClosed(page);
    await expect(pillStrip(page)).toBeFocused();

    // A click on the map with the focus on a Hazards button.
    await openCard(page);
    await cyclones.focus();
    const { at } = await clearLand(page);
    await page.mouse.click(at.x, at.y);
    await expectClosed(page);
    await expect(pillStrip(page)).toBeFocused();
    await expect(map).toHaveAttribute("data-selected", "");

    // Esc with the focus on a chip, outside the card: the chip keeps it.
    await openCard(page);
    const chip = page
      .getByTestId("chips")
      .getByRole("radio", { name: "Hazards", exact: true });
    await chip.focus();
    await page.keyboard.press("Escape");
    await expectClosed(page);
    await expect(chip).toBeFocused();
  });
});

test.describe("phone project: touch", () => {
  test.skip(({ isMobile }) => !isMobile, "touch only");

  test("acceptance row 2: a touch tap on the map closes the card and selects nothing", async ({
    page,
  }) => {
    const pointer = new Pointer(page, true);
    const map = await openMap(page, "?layer=gold");
    await openCard(page, pointer);
    const { at } = await clearLand(page);
    await pointer.click(at.x, at.y);
    await expectClosed(page);
    await settle(page);
    await expect(map).toHaveAttribute("data-selected", "");
  });

  test("acceptance row 3: a one-finger drag and a pinch leave the card open", async ({
    page,
  }) => {
    const pointer = new Pointer(page, true);
    await openMap(page, "?layer=gold");
    await openCard(page, pointer);
    const box = (await mapRoot(page).boundingBox())!;
    const mid = { x: box.x + box.width / 2, y: box.y + box.height * 0.3 };
    expect(await mapTakes(page, mid)).toBe(true);

    const before = await mapState(page);
    await pointer.drag(
      { x: mid.x + 40, y: mid.y },
      { x: mid.x - 40, y: mid.y },
    );
    await settle(page);
    const panned = await mapState(page);
    expect(panned.cx - before.cx).toBeCloseTo(80 / before.s, 1);
    await expect(legend(page)).toBeVisible();

    await pointer.pinch(mid, 60, 180);
    await settle(page);
    expect((await mapState(page)).s).toBeGreaterThan(panned.s);
    await expect(legend(page)).toBeVisible();
    await expect(pillStrip(page)).toHaveAttribute("aria-expanded", "true");
  });
});
