// The frame-time run (session 4.2b, ruling 8; PLAN §13.4). From v=4.00,106.09,14.00: drag 300 px
// across in 2 s; zoom to s = 30 about the middle in 1 s; drag 300 px in 2 s; zoom to s = 60 and
// back to 30 in 2 s each way. Desktop: 1,440 × 900 with the mouse and the wheel. Phone: a Pixel 7
// with the processor slowed four times, one finger and a two-finger pinch through Chromium's own
// touch input. The map records each frame it draws in window.__ozcivPerf (only with perf=1).
// Session 4.2d runs it four times, with names on: on the terrain view and with layer=gold,
// layer=population and layer=badges (the two layers with the fewest colours). Session 4.2e keeps
// all four (ruling 8, amended 2026-12-01), on the full-width phone map.
import { expect, test, type CDPSession, type Page } from "@playwright/test";
import { marginFor, WHEEL_ZOOM_PER_PX } from "../../src/components/map/camera";
import type { PerfFrame } from "../../src/components/map/controller";

const START = "v=4.00,106.09,14.00&perf=1";
// Session 5.1b, ruling 11: a ninth run, desktop only, with Outback – North and East selected (the
// region with the most boundary edges, 328), so the panel is open and the largest outline is
// redrawn in every frame.
const RUNS = [
  { name: "terrain", query: `?${START}` },
  { name: "gold", query: `?layer=gold&${START}` },
  { name: "population", query: `?layer=population&${START}` },
  { name: "badges", query: `?layer=badges&${START}` },
  { name: "terrain, r=40602", query: `?r=40602&${START}`, desktopOnly: true },
  // Session 5.1c, ruling 10: a tenth run, phone only, with the same region selected and the sheet
  // at the peek; the drags and pinches start in the map area the sheet leaves.
  {
    name: "terrain, r=40602, sheet at the peek",
    query: `?r=40602&${START}`,
    phoneOnly: true,
  },
] as const;
const SETTLE_MS = 600;
const STEP_MS = 16;

type Pt = { x: number; y: number };

const percentile = (values: number[], p: number) => {
  if (!values.length) return NaN;
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.min(sorted.length - 1, Math.ceil(p * sorted.length) - 1)];
};
const ms = (n: number) => (Number.isFinite(n) ? n.toFixed(1) : "–");

/** Calls `step(t)` with t from 0 to 1 every 16 ms of wall-clock time over `duration` ms. */
async function paced(duration: number, step: (t: number) => Promise<unknown>) {
  const start = Date.now();
  for (;;) {
    const t = Math.min(1, (Date.now() - start) / duration);
    await step(t);
    if (t >= 1) return;
    const next =
      start + Math.ceil((Date.now() - start + 1) / STEP_MS) * STEP_MS;
    await new Promise((r) => setTimeout(r, Math.max(0, next - Date.now())));
  }
}

const readS = (page: Page) =>
  page
    .getByTestId("map")
    .evaluate((el) => Number((el as HTMLElement).dataset.s));

class Desktop {
  constructor(private page: Page) {}
  async drag(from: Pt, to: Pt, duration: number) {
    await this.page.mouse.move(from.x, from.y);
    await this.page.mouse.down();
    await paced(duration, (t) =>
      this.page.mouse.move(
        from.x + (to.x - from.x) * t,
        from.y + (to.y - from.y) * t,
      ),
    );
    await this.page.mouse.up();
  }
  /** Wheel turns about `at`, with s going geometrically from `from` to each of `targets` in turn. */
  async zoom(at: Pt, from: number, targets: number[], duration: number) {
    await this.page.mouse.move(at.x, at.y);
    let s = from;
    for (const target of targets) {
      const s0 = s;
      await paced(duration, async (t) => {
        const want = s0 * (target / s0) ** t;
        const dy = -Math.log(want / s) / WHEEL_ZOOM_PER_PX;
        if (Math.abs(dy) > 1e-9) await this.page.mouse.wheel(0, dy);
        s = want;
      });
    }
  }
}

class Phone {
  constructor(private cdp: CDPSession) {}
  private async send(
    type: "touchStart" | "touchMove" | "touchEnd",
    points: Pt[],
  ) {
    await this.cdp.send("Input.dispatchTouchEvent", {
      type,
      touchPoints: points.map((p, id) => ({ x: p.x, y: p.y, id })),
    });
  }
  async drag(from: Pt, to: Pt, duration: number) {
    await this.send("touchStart", [from]);
    await paced(duration, (t) =>
      this.send("touchMove", [
        { x: from.x + (to.x - from.x) * t, y: from.y + (to.y - from.y) * t },
      ]),
    );
    await this.send("touchEnd", []);
  }
  /** A two-finger pinch about `at`: the fingers' distance goes geometrically through `ds` in turn. */
  async pinch(at: Pt, ds: number[], duration: number) {
    const fingers = (d: number) => [
      { x: at.x - d / 2, y: at.y },
      { x: at.x + d / 2, y: at.y },
    ];
    await this.send("touchStart", fingers(ds[0]));
    for (let i = 1; i < ds.length; i++) {
      const [a, b] = [ds[i - 1], ds[i]];
      await paced(duration, (t) =>
        this.send("touchMove", fingers(a * (b / a) ** t)),
      );
    }
    await this.send("touchEnd", []);
  }
}

for (const layer of RUNS)
  test(`frame time, ${layer.name}`, async ({ page }, info) => {
    const phone = info.project.name === "phone";
    test.skip(phone && "desktopOnly" in layer, "a 1,440 × 900 run");
    test.skip(!phone && "phoneOnly" in layer, "a phone run");
    const cdp = await page.context().newCDPSession(page);
    await page.goto(`/${layer.query}`);
    const map = page.getByTestId("map");
    await expect(map).toHaveAttribute("data-ready", "true");
    if ("desktopOnly" in layer)
      await expect(page.getByTestId("panel")).toBeVisible();
    if ("phoneOnly" in layer) {
      // The sheet opens at half; two taps on the grabber give full, then the peek.
      const panel = page.getByTestId("panel");
      await expect(panel).toHaveAttribute("data-sheet", "half");
      await page.waitForTimeout(700); // past its rise from the foot
      for (let i = 0; i < 2; i++) {
        // The grabber moves with the sheet's top, so it is found again for each tap.
        const grab = (await page
          .getByRole("button", { name: "Resize panel" })
          .boundingBox())!;
        const at = { x: grab.x + grab.width / 2, y: grab.y + grab.height / 2 };
        await cdp.send("Input.dispatchTouchEvent", {
          type: "touchStart",
          touchPoints: [{ ...at, id: 0 }],
        });
        await cdp.send("Input.dispatchTouchEvent", {
          type: "touchEnd",
          touchPoints: [],
        });
        await page.waitForTimeout(700);
      }
      await expect(panel).toHaveAttribute("data-sheet", "peek");
      await expect(map).toHaveAttribute("data-bands", "96,0,236");
    }
    await page.waitForTimeout(500);
    const box = (await map.boundingBox())!;
    // The middle of the map element; for the sheet run, of the map area the peek leaves (above it).
    const [top, , bottom] = ((await map.getAttribute("data-bands")) ?? "0,0,0")
      .split(",")
      .map(Number);
    const mid = {
      x: box.x + box.width / 2,
      y:
        "phoneOnly" in layer
          ? box.y + top + (box.height - top - bottom) / 2
          : box.y + box.height / 2,
    };
    // 300 px across, centred, inside the map element. (Under 4.2d's rail the phone's map was 240 px
    // wide and the drag started near its right edge; from 4.2e the phone's map fills the screen.)
    const startX = Math.min(mid.x + 150, box.x + box.width - 8);
    const right = { x: startX, y: mid.y };
    const left = { x: startX - 300, y: mid.y };

    if (phone) await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
    await page.evaluate(() => {
      (
        window as unknown as { __ozcivPerf: { frames: unknown[] } }
      ).__ozcivPerf.frames.length = 0;
    });

    const settle = () => page.waitForTimeout(SETTLE_MS);
    if (phone) {
      const p = new Phone(cdp);
      await p.drag(right, left, 2000);
      await settle();
      await p.pinch(mid, [100, (100 * 30) / 14], 1000);
      await settle();
      await p.drag(right, left, 2000);
      await settle();
      await p.pinch(mid, [100, 200, 100], 2000);
      await settle();
    } else {
      const d = new Desktop(page);
      await d.drag(right, left, 2000);
      await settle();
      await d.zoom(mid, 14, [30], 1000);
      await settle();
      await d.drag(right, left, 2000);
      await settle();
      await d.zoom(mid, 30, [60, 30], 2000);
      await settle();
    }
    if (phone) await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 });

    const frames: PerfFrame[] = await page.evaluate(
      () =>
        (window as unknown as { __ozcivPerf: { frames: PerfFrame[] } })
          .__ozcivPerf.frames,
    );
    const finalS = await readS(page);
    const gesture = frames.filter((f) => f.gesture);
    const durs = gesture.map((f) => f.dur);
    const forced = gesture.filter((f) => f.base === "forced").map((f) => f.dur);
    const settles = frames.filter((f) => f.base === "settle").map((f) => f.dur);
    const gaps = gesture
      .slice(1)
      .map((f, i) => f.t - gesture[i].t)
      .filter((g) => g < 100);
    const margin = marginFor({ width: box.width, height: box.height });
    const result = {
      run: `${phone ? "Pixel 7, CPU ÷4, touch" : "1,440 × 900, mouse and wheel"}, ${layer.name}`,
      gestureFrames: gesture.length,
      p95: percentile(durs, 0.95),
      longest: Math.max(...durs),
      forcedRedraws: forced.length,
      longestForced: forced.length ? Math.max(...forced) : NaN,
      settleRedraws: settles.map((v) => Number(v.toFixed(1))),
      longestSettle: settles.length ? Math.max(...settles) : NaN,
      gapP95: percentile(gaps, 0.95),
      margin: `${margin.x} × ${margin.y} px`,
      finalS,
      /** Every base redraw in order, with its s, so forced and settle redraws can be told apart. */
      baseRedraws: frames
        .filter((f) => f.base)
        .map(
          (f) =>
            `${f.base}${f.gesture ? "" : " (idle)"} ${f.dur.toFixed(1)} ms`,
        ),
    };
    console.log(
      `PERF ${info.project.name}: ${result.run}; ${result.gestureFrames} gesture frames; ` +
        `p95 ${ms(result.p95)} ms; longest ${ms(result.longest)} ms; ` +
        `${result.forcedRedraws} forced redraws (longest ${ms(result.longestForced)} ms); ` +
        `redraw after settling ${result.settleRedraws.join(", ")} ms (longest ${ms(result.longestSettle)}); ` +
        `frame gap p95 ${ms(result.gapP95)} ms (not gated); margin ${result.margin}; final s ${finalS}
  base redraws in order: ${result.baseRedraws.join("; ")}`,
    );
    await info.attach("perf.json", {
      body: JSON.stringify(result, null, 2),
      contentType: "application/json",
    });

    // The run measured gestures, not an idle map, and ended where the script meant it to.
    expect(result.gestureFrames).toBeGreaterThan(100);
    expect(finalS).toBeGreaterThan(29.5);
    expect(finalS).toBeLessThan(30.5);
    if (phone) {
      expect
        .soft(result.p95, "95th percentile, slowed phone")
        .toBeLessThanOrEqual(22);
      expect
        .soft(result.longest, "longest frame, slowed phone")
        .toBeLessThanOrEqual(50);
    } else {
      expect
        .soft(result.p95, "95th percentile, desktop")
        .toBeLessThanOrEqual(16.7);
    }
  });
