// Session 5.1d, ruling 9: the frame time of the longest fly the map can make, on the layer with the
// fewest colours. On `layer=population` at the national view: the search "sydney inner" and Enter,
// recorded until the map settles. One run on each project (desktop 1,440 × 900; a Pixel 7 with the
// processor slowed four times). The gesture runs' own checks (frame count, final s) do not fit a
// fly, so this spec has its own: `data-selected` ends as 11703, and frames were recorded between
// Enter and the settle. The targets, as Fable's check of 2026-12-02 rewrote them: a fly has ten to
// twenty frames, two or three of them redraws of the base, so its 95th percentile is a redraw. On
// the slowed phone no frame takes over 50 ms, and the frames that did not redraw the base take at
// most 22 ms at the 95th percentile; on the desktop every frame, at most 16.7 ms at the 95th.
import { expect, test } from "@playwright/test";
import type { PerfFrame } from "../../src/components/map/controller";

const percentile = (values: number[], p: number) => {
  if (!values.length) return NaN;
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.min(sorted.length - 1, Math.ceil(p * sorted.length) - 1)];
};
const ms = (n: number) => (Number.isFinite(n) ? n.toFixed(1) : "–");

test("frame time, the fly to Sydney Inner City on population", async ({
  page,
}, info) => {
  const phone = info.project.name === "phone";
  const cdp = await page.context().newCDPSession(page);
  await page.goto("/?layer=population&perf=1");
  const map = page.getByTestId("map");
  await expect(map).toHaveAttribute("data-ready", "true", { timeout: 15_000 });
  const field = page.getByRole("combobox", {
    name: "Search regions and places",
  });
  await field.fill("sydney inner");
  await expect(page.getByRole("option")).toHaveCount(1);
  await page.waitForTimeout(500);
  if (phone) await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  const startT: number = await page.evaluate(() => {
    (
      window as unknown as { __ozcivPerf: { frames: unknown[] } }
    ).__ozcivPerf.frames.length = 0;
    return performance.now();
  });
  await field.press("Enter");
  // The fly (600 ms) and the settle after it, with room for the slowed processor.
  await page.waitForTimeout(phone ? 3000 : 1500);
  if (phone) await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 });
  await expect(map).toHaveAttribute("data-selected", "11703");

  const frames: PerfFrame[] = await page.evaluate(
    () =>
      (window as unknown as { __ozcivPerf: { frames: PerfFrame[] } })
        .__ozcivPerf.frames,
  );
  const gesture = frames.filter((f) => f.gesture && f.t >= startT);
  const durs = gesture.map((f) => f.dur);
  const forced = gesture.filter((f) => f.base === "forced").map((f) => f.dur);
  const settles = frames.filter((f) => f.base === "settle").map((f) => f.dur);
  const gaps = gesture
    .slice(1)
    .map((f, i) => f.t - gesture[i].t)
    .filter((g) => g < 100);
  const result = {
    run: `${phone ? "Pixel 7, CPU ÷4" : "1,440 × 900"}, population, the fly to 11703`,
    gestureFrames: gesture.length,
    p95: percentile(durs, 0.95),
    /** The 95th percentile over the frames that did not redraw the base (the phone's gate). */
    p95NoRedraw: percentile(
      gesture.filter((f) => f.base === "").map((f) => f.dur),
      0.95,
    ),
    longest: Math.max(...durs),
    forcedRedraws: forced.length,
    longestForced: forced.length ? Math.max(...forced) : NaN,
    longestSettle: settles.length ? Math.max(...settles) : NaN,
    gapP95: percentile(gaps, 0.95),
    /** Every frame from Enter on: ms after Enter, why the base was redrawn (if it was), duration. */
    frames: frames
      .filter((f) => f.t >= startT)
      .map(
        (f) =>
          `${(f.t - startT).toFixed(0)} ms ${f.base || "-"} ${f.dur.toFixed(1)}`,
      ),
  };
  console.log(
    `PERF ${info.project.name}: ${result.run}; ${result.gestureFrames} fly frames; ` +
      `p95 ${ms(result.p95)} ms; p95 without redraws ${ms(result.p95NoRedraw)} ms; longest ${ms(result.longest)} ms; ` +
      `${result.forcedRedraws} forced redraws (longest ${ms(result.longestForced)} ms); ` +
      `longest settle redraw ${ms(result.longestSettle)} ms; frame gap p95 ${ms(result.gapP95)} ms (not gated)
  frames: ${result.frames.join("; ")}`,
  );
  await info.attach("perf.json", {
    body: JSON.stringify(result, null, 2),
    contentType: "application/json",
  });

  expect(result.gestureFrames).toBeGreaterThan(0);
  if (phone) {
    expect
      .soft(
        result.p95NoRedraw,
        "95th percentile of the frames that did not redraw the base, slowed phone",
      )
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
