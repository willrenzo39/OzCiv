// Helpers for the map's Playwright checks. Where a hex is on screen is worked out from the root's
// data attributes (shared ruling 6) and the functions of src/lib/, never from the page's internals.
import type { CDPSession, Locator, Page, TestInfo } from "@playwright/test";
import { expect } from "@playwright/test";
import { hexCentre } from "../src/lib/hex";
import { buildTopology, hexAtPoint } from "../src/lib/topology";
import {
  mapToScreen,
  screenToMap,
  type Bands,
  type View,
  type Viewport,
} from "../src/lib/view";
import { siteData } from "../src/test/site-files";
import { readPng, type Rgba } from "./png";

export const data = siteData();
export const topo = buildTopology(data);

export type MapState = View & {
  tier: string;
  layer: string;
  selected: string;
};

export function mapRoot(page: Page): Locator {
  return page.getByTestId("map");
}

export async function openMap(page: Page, query = ""): Promise<Locator> {
  await page.goto(`/${query}`);
  const map = mapRoot(page);
  // 15 s, not the default 5: with eight workers headless Chromium sometimes holds a page's first
  // animation frame for about 4.9 s, on a bare page too (measured in session 4.2e).
  await expect(map).toHaveAttribute("data-ready", "true", { timeout: 15_000 });
  return map;
}

export async function mapState(page: Page): Promise<MapState> {
  return mapRoot(page).evaluate((el) => {
    const d = (el as HTMLElement).dataset;
    return {
      s: Number(d.s),
      cx: Number(d.cx),
      cy: Number(d.cy),
      tier: d.tier ?? "",
      layer: d.layer ?? "",
      selected: d.selected ?? "",
    };
  });
}

/** The raw attribute strings, for exact two-decimal comparisons. */
export async function viewText(page: Page): Promise<[string, string, string]> {
  return mapRoot(page).evaluate((el) => {
    const d = (el as HTMLElement).dataset;
    return [d.s ?? "", d.cx ?? "", d.cy ?? ""] as [string, string, string];
  });
}

export async function viewport(
  page: Page,
): Promise<Viewport & { x: number; y: number }> {
  const box = await mapRoot(page).boundingBox();
  if (!box) throw new Error("the map has no box");
  const windowWidth = await page.evaluate(() => window.innerWidth);
  return {
    x: box.x,
    y: box.y,
    width: box.width,
    height: box.height,
    // From 5.1b the controller works the bands out and writes them to `data-bands` (§7, shared
    // ruling 3): the layout's, and on the right the panel's while it shows.
    bands: await bandsOf(page),
    windowWidth,
  };
}

/** The bands the map's root carries in `data-bands`, written `top,right,bottom`. */
export async function bandsOf(page: Page): Promise<Bands> {
  const text = await mapRoot(page).getAttribute("data-bands");
  const [top, right, bottom] = (text ?? "").split(",").map(Number);
  if (![top, right, bottom].every(Number.isFinite))
    throw new Error(`the map's data-bands is "${text}"`);
  return { top, right, bottom };
}

/** Where a hex's centre is on the page, in CSS pixels. */
export async function hexOnPage(page: Page, id: number) {
  const vp = await viewport(page);
  const st = await mapState(page);
  const c = hexCentre(data.hexes.q[id], data.hexes.r[id]);
  const p = mapToScreen(st, vp, c.x, c.y);
  return { x: vp.x + p.x, y: vp.y + p.y };
}

/** The cell under a page point, or −1. */
export async function hexUnder(
  page: Page,
  x: number,
  y: number,
): Promise<number> {
  const vp = await viewport(page);
  const st = await mapState(page);
  const m = screenToMap(st, vp, x - vp.x, y - vp.y);
  return hexAtPoint(topo, m.x, m.y);
}

/** The colour at a page point, read from a screenshot (so device pixels are what is checked). */
export async function pixelAt(page: Page, x: number, y: number): Promise<Rgba> {
  const png = readPng(
    await page.screenshot({
      clip: { x: Math.floor(x), y: Math.floor(y), width: 1, height: 1 },
    }),
  );
  return png.pixel(Math.floor(png.width / 2), Math.floor(png.height / 2));
}

export function expectColour(
  actual: Rgba,
  expected: readonly [number, number, number],
  within = 3,
) {
  for (let i = 0; i < 3; i++) {
    expect(
      Math.abs(actual[i] - expected[i]),
      `channel ${i} of rgb(${actual.slice(0, 3).join(", ")}) against rgb(${expected.join(", ")})`,
    ).toBeLessThanOrEqual(within);
  }
}

export const isPhone = (info: TestInfo) => info.project.name === "phone";

/** Pointer input: the mouse on the desktop project, Chromium's own touch input on the phone. */
export class Pointer {
  private cdp: CDPSession | null = null;
  constructor(
    private page: Page,
    private touch: boolean,
  ) {}

  private async session() {
    if (!this.cdp)
      this.cdp = await this.page.context().newCDPSession(this.page);
    return this.cdp;
  }

  private async touches(
    type: "touchStart" | "touchMove" | "touchEnd",
    points: { x: number; y: number }[],
  ) {
    await (
      await this.session()
    ).send("Input.dispatchTouchEvent", {
      type,
      touchPoints: points.map((p, i) => ({ x: p.x, y: p.y, id: i })),
    });
  }

  async drag(
    from: { x: number; y: number },
    to: { x: number; y: number },
    steps = 20,
  ) {
    if (!this.touch) {
      await this.page.mouse.move(from.x, from.y);
      await this.page.mouse.down();
      await this.page.mouse.move(to.x, to.y, { steps });
      await this.page.mouse.up();
      return;
    }
    await this.touches("touchStart", [from]);
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      await this.touches("touchMove", [
        { x: from.x + (to.x - from.x) * t, y: from.y + (to.y - from.y) * t },
      ]);
    }
    await this.touches("touchEnd", []);
  }

  async click(x: number, y: number) {
    if (!this.touch) await this.page.mouse.click(x, y);
    else {
      await this.touches("touchStart", [{ x, y }]);
      await this.touches("touchEnd", []);
    }
  }

  /** Two fingers about a middle point, their distance going from `d0` to `d1`. */
  async pinch(
    mid: { x: number; y: number },
    d0: number,
    d1: number,
    steps = 20,
  ) {
    const at = (d: number) => [
      { x: mid.x - d / 2, y: mid.y },
      { x: mid.x + d / 2, y: mid.y },
    ];
    await this.touches("touchStart", at(d0));
    for (let i = 1; i <= steps; i++)
      await this.touches("touchMove", at(d0 + ((d1 - d0) * i) / steps));
    await this.touches("touchEnd", []);
  }
}

/** Waits past the 120 ms settle, so the base has redrawn and the URL is written. */
export async function settle(page: Page) {
  await page.waitForTimeout(400);
}
