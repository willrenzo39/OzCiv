// Session 6.1a's acceptance rows 1 to 5, on the built site: the layout in other systems' fonts
// (PHASES §8). Row 1 runs one rule about text and its box (ruling 1) on the pages at the windows as
// drawn; row 2 runs it again in the same page after a style that sets the wide font (ruling 2).
// Rows 3 to 5 look at the legend card and the yields' strip. No row asserts a size in px of a box
// that holds text (shared ruling 3): each compares one box with another. Every row sets the window
// itself, so the spec runs in the desktop project only (ruling 8).
import { expect, test, type Page } from "@playwright/test";
import { LAYERS, HAZARDS } from "../src/lib/layers";
import { mapRoot, settle } from "./map-helpers";

/** Ruling 2: the wide default font of a Linux desktop, which CI draws with or near. */
const WIDE = `:root{--font-text:"DejaVu Sans",sans-serif;--font-display:"DejaVu Sans",sans-serif}`;

/**
 * Row 4's crowded run: every letter in the strip spread by 3 px, on top of the wide run, so that
 * the six cells cannot fit one row in any font and the second row is tested on every machine.
 */
const CROWDED = `.sheet-yields *{letter-spacing:3px !important}`;

const PAGES = [
  "/",
  "/?r=11703",
  "/?r=11703&vs=20604",
  "/?layer=hazards",
  "/?r=11703&layer=housing",
  "/r/sydney-inner-city",
  "/regions",
  "/about",
] as const;

const WINDOWS = [
  [1440, 900],
  [1024, 768],
  [888, 378],
  [390, 844],
  [320, 568],
] as const;

/** Past the sheet's 240 ms move and the settle after it (as in sheet.spec.ts). */
const SHEET_SETTLED = 700;

const legend = (page: Page) => page.getByRole("region", { name: "Legend" });

/** Waits for the page's fonts and two frames, so the layout has followed a change of style. */
async function laidOut(page: Page) {
  await page.evaluate(async () => {
    await document.fonts.ready;
    await new Promise((r) =>
      requestAnimationFrame(() => requestAnimationFrame(r)),
    );
  });
}

/** Ruling 2's style, added to the page as it is. */
async function goWide(page: Page) {
  await page.addStyleTag({ content: WIDE });
  await laidOut(page);
  // Anything that follows a resize of a box (the card's cap, the bands) has its frame.
  await page.waitForTimeout(300);
}

/**
 * The fonts the browser drew an element's text with, by their family names (Chromium only). It is
 * for a line in the log, so it never throws: a failure to read the font is not the test's finding.
 */
async function drawnWith(page: Page, selector: string) {
  const cdp = await page.context().newCDPSession(page);
  try {
    await cdp.send("DOM.enable");
    await cdp.send("CSS.enable");
    const { root } = await cdp.send("DOM.getDocument");
    const { nodeId } = await cdp.send("DOM.querySelector", {
      nodeId: root.nodeId,
      selector,
    });
    const { fonts } = await cdp.send("CSS.getPlatformFontsForNode", { nodeId });
    return fonts.map((f) => f.familyName).join(" + ") || "no font";
  } catch {
    return "a font the test could not read";
  } finally {
    await cdp.detach().catch(() => {});
  }
}

/** Loads a page and waits for it to settle: the map's first frame, or the table's hydration. */
async function load(page: Page, path: string) {
  await page.goto(path);
  if (path === "/regions")
    await expect(page.getByTestId("regions-table")).toHaveAttribute(
      "data-ready",
      "true",
      { timeout: 15_000 },
    );
  else if (path !== "/about") {
    await expect(mapRoot(page)).toHaveAttribute("data-ready", "true", {
      timeout: 15_000,
    });
    await settle(page);
  }
  await laidOut(page);
}

/**
 * Ruling 1, run in the page: every fault it finds, as a line of text. Read in one `evaluate`, so a
 * text's rectangles and its box are of the same frame.
 */
function rule(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const faults = new Set<string>();
    const W = window.innerWidth;
    const px = (n: number) => `${Math.round(n * 10) / 10} px`;
    const css = (el: Element) => getComputedStyle(el);
    const scrolls = (s: CSSStyleDeclaration) =>
      /auto|scroll/.test(s.overflowX) || /auto|scroll/.test(s.overflowY);
    const hides = (s: CSSStyleDeclaration) =>
      /hidden|clip/.test(s.overflowX) || /hidden|clip/.test(s.overflowY);
    const trims = (s: CSSStyleDeclaration) => {
      const clamp = s.getPropertyValue("-webkit-line-clamp");
      return s.textOverflow === "ellipsis" || (!!clamp && clamp !== "none");
    };
    const sideways = (el: Element) => el.scrollWidth > el.clientWidth + 1;
    const exemptScroll = (el: Element) =>
      el.matches("[data-testid=chips], [data-testid=regions-scroll]");
    const label = (el: Element) => {
      const id = el.getAttribute("data-testid");
      const cls =
        typeof el.className === "string"
          ? el.className.trim().split(/\s+/).slice(0, 3).join(".")
          : "";
      return `<${el.tagName.toLowerCase()}${id ? ` ${id}` : ""}${cls ? ` .${cls}` : ""}>`;
    };
    const placedAncestor = (el: Element): Element | null => {
      let p = el.parentElement;
      while (p && css(p).position === "static") p = p.parentElement;
      return p;
    };
    const shown = (el: Element) =>
      el.checkVisibility({ opacityProperty: true, visibilityProperty: true });

    // (d) The page does not scroll sideways.
    const root = document.documentElement;
    if (root.scrollWidth > W + 1)
      faults.add(`(d) the page scrolls sideways: ${root.scrollWidth} > ${W}`);

    // (e) No box that scrolls has a sideways scroll, but the two that do by design.
    for (const el of document.body.querySelectorAll("*")) {
      if (!scrolls(css(el)) || exemptScroll(el) || !shown(el)) continue;
      if (sideways(el))
        faults.add(
          `(e) ${label(el)} scrolls sideways: ${el.scrollWidth} > ${el.clientWidth}`,
        );
    }

    const walker = document.createTreeWalker(
      document.body,
      NodeFilter.SHOW_TEXT,
    );
    const range = document.createRange();
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const text = (node.textContent ?? "").trim();
      const el = node.parentElement;
      if (!text || !el) continue;
      if (el.closest("canvas, svg, script, style, noscript, template"))
        continue;
      if (!shown(el)) continue;
      const box = el.getBoundingClientRect();
      if (box.width <= 2 || box.height <= 2) continue;
      range.selectNodeContents(node);
      const rects = [...range.getClientRects()].filter(
        (r) => r.width > 0 && r.height > 0,
      );
      if (rects.length === 0) continue;
      const right = Math.max(...rects.map((r) => r.right));
      const bottom = Math.max(...rects.map((r) => r.bottom));
      const name = `"${text.slice(0, 40)}"`;
      const own = css(el);

      // The boxes that clip this text, walked as ruling 1 (b) says; and the box that scrolls, if
      // the walk ends at one.
      const clips: { el: Element; s: CSSStyleDeclaration }[] = [];
      let scroller: Element | null = null;
      for (let c: Element | null = el; c && c !== root;) {
        const s = css(c);
        if (scrolls(s)) {
          scroller = c;
          break;
        }
        if (hides(s)) clips.push({ el: c, s });
        if (s.position === "fixed") break;
        c = s.position === "absolute" ? placedAncestor(c) : c.parentElement;
      }
      const trimmed = trims(own) || clips.some((c) => trims(c.s));

      // (a) It does not end past the right edge of its own element.
      if (
        own.display !== "inline" &&
        own.overflowX === "visible" &&
        !trimmed &&
        right > box.right + 1
      )
        faults.add(
          `(a) ${name} ends ${px(right - box.right)} past its own ${label(el)}`,
        );

      // (b) It is not cut at the right or the foot by a box that hides its overflow. (Ruling 1
      // exempts a trimmed text from (a) only; the site has no ellipsis or line clamp today.)
      for (const { el: c, s } of clips) {
        const cb = c.getBoundingClientRect();
        const edgeR = cb.right - parseFloat(s.borderRightWidth);
        const edgeB = cb.bottom - parseFloat(s.borderBottomWidth);
        if (right > edgeR + 1)
          faults.add(
            `(b) ${name} is cut ${px(right - edgeR)} at the right by ${label(c)}`,
          );
        if (bottom > edgeB + 1)
          faults.add(
            `(b) ${name} is cut ${px(bottom - edgeB)} at the foot by ${label(c)}`,
          );
      }

      // (c) It does not end past the window's right edge, unless a box that scrolls holds it.
      if (right > W + 1) {
        let held = !!scroller;
        for (let p = el.parentElement; p && !held; p = p.parentElement)
          held = scrolls(css(p));
        if (!held)
          faults.add(`(c) ${name} ends ${px(right - W)} past the window`);
      }
    }
    return [...faults];
  });
}

/** Whether the page has a region selected, so the sheet shows at the two narrow windows. */
const withRegion = (path: string) =>
  path.startsWith("/r/") ||
  new URLSearchParams(path.split("?")[1] ?? "").has("r");

test.describe("the rule on the pages at the windows (rows 1 and 2)", () => {
  test.skip(({ isMobile }) => isMobile, "sets the window's size itself");

  for (const [w, h] of WINDOWS)
    for (const path of PAGES)
      test(`rows 1 and 2: ${path} at ${w}x${h}`, async ({ page }) => {
        await page.setViewportSize({ width: w, height: h });
        await load(page, path);
        const states: { name: string; drawn: string[] }[] = [];
        states.push({ name: "", drawn: await rule(page) });
        const full = w < 768 && withRegion(path);
        if (full) {
          const panel = page.getByTestId("panel");
          await expect(panel).toHaveAttribute("data-sheet", "half");
          await page.getByRole("button", { name: "Resize panel" }).click();
          await expect(panel).toHaveAttribute("data-sheet", "full");
          await page.waitForTimeout(SHEET_SETTLED);
          states.push({ name: " (sheet full)", drawn: await rule(page) });
        }
        // Row 1's findings are reported now, so a later step that throws does not hide them.
        states.forEach((s) =>
          expect
            .soft(s.drawn, `row 1, as drawn${s.name}: ${path} at ${w}x${h}`)
            .toEqual([]),
        );
        // Row 2, in the same page: the wide font, then each state again.
        await goWide(page);
        const wide: string[][] = [];
        if (full) {
          wide.push(await rule(page)); // full
          await page.getByRole("button", { name: "Resize panel" }).click(); // to the peek
          await page.getByRole("button", { name: "Resize panel" }).click(); // to half
          await expect(page.getByTestId("panel")).toHaveAttribute(
            "data-sheet",
            "half",
          );
          await page.waitForTimeout(SHEET_SETTLED);
          wide.unshift(await rule(page)); // half
        } else wide.push(await rule(page));

        states.forEach((s, i) =>
          expect
            .soft(wide[i], `row 2, wide run${s.name}: ${path} at ${w}x${h}`)
            .toEqual([]),
        );
      });
});

/** Row 3's look at the card: its texts against its content edge and their buttons, its box that
 * scrolls, and its buttons' columns. */
function cardFaults(page: Page): Promise<string[]> {
  return legend(page).evaluate(
    (card, names: string[]) => {
      const faults: string[] = [];
      const px = (n: number) => `${Math.round(n * 10) / 10} px`;
      const s = getComputedStyle(card);
      const cb = card.getBoundingClientRect();
      const contentRight =
        cb.right - parseFloat(s.borderRightWidth) - parseFloat(s.paddingRight);
      const walker = document.createTreeWalker(card, NodeFilter.SHOW_TEXT);
      const range = document.createRange();
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        const text = (node.textContent ?? "").trim();
        const el = node.parentElement;
        if (!text || !el || el.closest("svg")) continue;
        if (
          !el.checkVisibility({
            opacityProperty: true,
            visibilityProperty: true,
          })
        )
          continue;
        range.selectNodeContents(node);
        const rects = [...range.getClientRects()].filter((r) => r.width > 0);
        if (rects.length === 0) continue;
        const right = Math.max(...rects.map((r) => r.right));
        const name = `"${text.slice(0, 40)}"`;
        if (right > contentRight + 0.5)
          faults.push(
            `${name} ends ${px(right - contentRight)} past the card's content edge`,
          );
        const button = el.closest("button");
        if (button) {
          const br = button.getBoundingClientRect().right;
          if (right > br + 0.5)
            faults.push(`${name} ends ${px(right - br)} past its button`);
        }
      }
      for (const el of card.querySelectorAll("*")) {
        const cs = getComputedStyle(el);
        if (!/auto|scroll/.test(cs.overflowX + cs.overflowY)) continue;
        if (el.scrollWidth > el.clientWidth + 1)
          faults.push(
            `the box that scrolls has a sideways scroll: ${el.scrollWidth} > ${el.clientWidth}`,
          );
      }
      const columns = new Map<number, DOMRect[]>();
      for (const b of card.querySelectorAll("button[aria-pressed]")) {
        const r = b.getBoundingClientRect();
        const key = Math.round(r.left);
        columns.set(key, [...(columns.get(key) ?? []), r]);
      }
      for (const col of columns.values()) {
        col.sort((a, b) => a.top - b.top);
        for (let i = 1; i < col.length; i++)
          if (col[i - 1].bottom > col[i].top + 0.5)
            faults.push(
              `a button's foot is ${px(col[i - 1].bottom - col[i].top)} below the top of the next`,
            );
      }
      // On Hazards (ruling 4 as amended): each label on one line; and where the three buttons at
      // their max-content widths and the two gaps fit the row, the three share one row.
      const hazards = [...card.querySelectorAll("button[aria-pressed]")].filter(
        (b) => names.includes((b.textContent ?? "").trim()),
      ) as HTMLElement[];
      if (hazards.length > 0) {
        for (const b of hazards) {
          range.selectNodeContents(b);
          const lines = [...range.getClientRects()].filter((r) => r.width > 0);
          if (lines.length !== 1)
            faults.push(
              `"${b.textContent?.trim()}" is on ${lines.length} lines, not one`,
            );
        }
        const row = hazards[0].parentElement!;
        const rs = getComputedStyle(row);
        const gap = parseFloat(rs.columnGap) || 0;
        const widths = hazards.map((b) => {
          const before = b.style.cssText;
          b.style.flex = "none";
          b.style.width = "max-content";
          const w = b.getBoundingClientRect().width;
          b.style.cssText = before;
          return w;
        });
        const need =
          widths.reduce((a, w) => a + w, 0) + gap * (hazards.length - 1);
        const tops = hazards.map((b) => b.getBoundingClientRect().top);
        if (
          need <= row.clientWidth &&
          Math.max(...tops) - Math.min(...tops) > 0.5
        )
          faults.push(
            `the three Hazards buttons fit one row (${px(need)} of ${px(row.clientWidth)}) but do not share it`,
          );
      }
      return faults;
    },
    HAZARDS.map((z) => z.name),
  );
}

test.describe("the legend card (row 3)", () => {
  test.skip(({ isMobile }) => isMobile, "sets the window's size itself");

  for (const [w, h] of [
    [1440, 900],
    [1024, 768],
    [390, 844],
    [320, 568],
  ] as const)
    test(`row 3: every layer's card at ${w}x${h}`, async ({ page }) => {
      test.setTimeout(90_000);
      await page.setViewportSize({ width: w, height: h });
      await load(page, "/");
      if (w < 1280) {
        await page.getByRole("button", { name: "Legend", exact: true }).click();
      }
      await expect(legend(page)).toBeVisible();
      const all: string[] = [];
      for (const run of ["as drawn", "wide run"]) {
        if (run === "wide run") await goWide(page);
        for (const layer of LAYERS) {
          await page.keyboard.press(String(layer.key));
          await expect(mapRoot(page)).toHaveAttribute("data-layer", layer.id);
          await expect(legend(page)).toBeVisible();
          const choices =
            layer.id === "hazards" ? HAZARDS.map((z) => z.name) : [null];
          for (const choice of choices) {
            if (choice)
              await legend(page)
                .getByRole("button", { name: choice, exact: true })
                .click();
            await laidOut(page);
            const where = `${run}, ${layer.name}${choice ? ` (${choice})` : ""}, ${w}x${h}`;
            for (const f of await cardFaults(page)) all.push(`${where}: ${f}`);
          }
        }
      }
      expect(all).toEqual([]);
    });
});

test.describe("the yields' strip keeps its shape (row 4)", () => {
  test.skip(({ isMobile }) => isMobile, "sets the window's size itself");

  for (const [w, h] of [
    [1440, 900],
    [888, 378],
    [390, 844],
    [360, 640],
    [320, 568],
  ] as const)
    test(`row 4: the strip at ${w}x${h}`, async ({ page }) => {
      await page.setViewportSize({ width: w, height: h });
      await load(page, "/?r=11703");
      if (w < 768) {
        await expect(page.getByTestId("panel")).toHaveAttribute(
          "data-sheet",
          "half",
        );
        await page.getByRole("button", { name: "Resize panel" }).click();
        await expect(page.getByTestId("panel")).toHaveAttribute(
          "data-sheet",
          "full",
        );
        await page.waitForTimeout(SHEET_SETTLED);
      }
      const strip = page.locator(".sheet-yields");
      const all: string[] = [];
      for (const run of ["as drawn", "wide run", "crowded run"]) {
        if (run === "wide run") await goWide(page);
        if (run === "crowded run") {
          await page.addStyleTag({ content: CROWDED });
          await laidOut(page);
        }
        const found = await strip.evaluate((el) => {
          const out: string[] = [];
          const px = (n: number) => `${Math.round(n * 10) / 10} px`;
          const inner = el.clientWidth;
          const cells = [...el.children] as HTMLElement[];
          if (cells.length !== 6)
            out.push(`the strip has ${cells.length} cells, not six`);
          const rects = cells.map((c) => c.getBoundingClientRect());
          const widths = rects.map((r) => r.width);
          // The cells by row: one row wherever the six fit, more where they cannot.
          const rows: { top: number; sum: number }[] = [];
          for (const r of rects) {
            const row = rows.find((x) => Math.abs(x.top - r.top) < 1);
            if (row) row.sum += r.width;
            else rows.push({ top: r.top, sum: r.width });
          }
          rows.forEach((row, i) => {
            if (Math.abs(row.sum - inner) > 1)
              out.push(
                `the cells of row ${i + 1} add up to ${px(row.sum)}, the strip's inner width is ${px(inner)}`,
              );
          });
          const range = document.createRange();
          cells.forEach((cell, i) => {
            const cr = rects[i];
            const walker = document.createTreeWalker(
              cell,
              NodeFilter.SHOW_TEXT,
            );
            for (let n = walker.nextNode(); n; n = walker.nextNode()) {
              const text = (n.textContent ?? "").trim();
              if (!text) continue;
              range.selectNodeContents(n);
              for (const r of range.getClientRects()) {
                if (r.width === 0) continue;
                if (r.right > cr.right + 1 || r.left < cr.left - 1)
                  out.push(
                    `"${text}" leaves its cell by ${px(Math.max(r.right - cr.right, cr.left - r.left))}`,
                  );
              }
            }
          });
          // A cell's least width: what it takes when it shares nothing and is as narrow as its
          // content allows, whether the strip lays it out as a grid's cell or a flex item.
          const least = cells.map((c) => {
            const { flex, width } = c.style;
            c.style.flex = "none";
            c.style.width = "min-content";
            const lw = c.getBoundingClientRect().width;
            c.style.flex = flex;
            c.style.width = width;
            return lw;
          });
          const need = least.reduce((a, b) => a + b, 0);
          if (need <= inner - 1 && rows.length !== 1)
            out.push(
              `the six least widths add up to ${px(need)} of ${px(inner)}, yet the strip has ${rows.length} rows`,
            );
          if (need > inner + 1 && rows.length === 1)
            out.push(
              `the six least widths add up to ${px(need)}, more than the strip's ${px(inner)}, yet the six share one row`,
            );
          if (least.every((l) => l <= inner / 6)) {
            const spread = Math.max(...widths) - Math.min(...widths);
            if (spread > 0.5)
              out.push(
                `every cell fits a sixth, yet the widths differ by ${px(spread)}`,
              );
          }
          return {
            out,
            rows: rows.length,
            least: least.map((l) => Math.round(l * 10) / 10),
            need,
            inner,
          };
        });
        for (const f of found.out) all.push(`${run}, ${w}x${h}: ${f}`);
        // The crowded run is the test's own stimulus: at the narrowest window it must crowd.
        if (run === "crowded run" && w === 320 && found.need <= found.inner + 1)
          all.push(
            `${run}, ${w}x${h}: the crowded run did not crowd (the six need ${found.need} px of ${found.inner} px), so the second row was not tested`,
          );
        // Row 7 asks what another machine's font found. Where the six do not fit in a font this
        // machine has (the crowded run is made not to fit), say which font and how wide.
        if (found.rows > 1 && run !== "crowded run")
          console.log(
            `row 4, ${run}, ${w}x${h}: the six cells do not fit one row. Least widths ${found.least.join(", ")} px; the strip has ${found.inner} px. Names drawn in ${await drawnWith(page, ".sheet-yields button > span")}, figures in ${await drawnWith(page, ".sheet-yields button span span")}.`,
          );
      }
      expect(all).toEqual([]);
    });
});

test.describe("the legend card's cap in the wide run (row 5)", () => {
  test.skip(({ isMobile }) => isMobile, "sets the window's size itself");

  for (const [w, h] of [
    [888, 378],
    [1024, 400],
  ] as const)
    test(`row 5: the card at ${w}x${h}`, async ({ page }) => {
      await page.setViewportSize({ width: w, height: h });
      await load(page, "/?r=11703&layer=badges");
      await page.getByRole("button", { name: "Legend", exact: true }).click();
      await expect(legend(page)).toBeVisible();
      await goWide(page);
      const got = await page.evaluate(() => {
        const card = document.querySelector("section[aria-label=Legend]")!;
        const chips = document.querySelector("[data-testid=chips]")!;
        const close = document.querySelector(
          "button[aria-label='Close legend']",
        )!;
        const c = close.getBoundingClientRect();
        return {
          cardTop: card.getBoundingClientRect().top,
          chipsFoot: chips.getBoundingClientRect().bottom,
          closeInside:
            c.left >= 0 &&
            c.top >= 0 &&
            c.right <= window.innerWidth &&
            c.bottom <= window.innerHeight,
        };
      });
      expect(got.cardTop).toBeGreaterThanOrEqual(got.chipsFoot);
      expect(got.closeInside).toBe(true);
    });
});
