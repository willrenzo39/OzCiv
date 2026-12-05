// Session 5.1d, ruling 5: which region an arrow key moves to. Pure. Seen from the selected region's
// seat hex centre, every other region's seat hex centre is in one of four quarters: east or west
// where it is at least as far across as up or down, else north or south. The key selects the
// nearest in its quarter; on a tie, the lower code (regions are in code order, so the lower index).
// Worked in whole numbers so ties are exact: for seat hexes that differ by (Δq, Δr), "across" is
// 2Δq + Δr, "down" is Δr (y grows to the south), and four times the squared distance is
// (2Δq + Δr)² + 3Δr²; east or west where (2Δq + Δr)² ≥ 3Δr².
import type { FirstStage } from "./data";
import { hexCentre, type Point } from "./hex";

export type ArrowKey = "ArrowRight" | "ArrowLeft" | "ArrowUp" | "ArrowDown";

export const ARROW_KEYS: readonly string[] = [
  "ArrowRight",
  "ArrowLeft",
  "ArrowUp",
  "ArrowDown",
];

/** The region `key` moves to from region `from`, or −1 where that quarter is empty. */
export function arrowTarget(
  data: FirstStage,
  from: number,
  key: ArrowKey,
): number {
  const regions = data.regions.regions;
  const { q, r } = data.hexes;
  const seat = regions[from].seatHex;
  let best = -1;
  let bestD = Infinity;
  for (let i = 0; i < regions.length; i++) {
    if (i === from) continue;
    const h = regions[i].seatHex;
    const dq = q[h] - q[seat];
    const dr = r[h] - r[seat];
    const across = 2 * dq + dr;
    const sideways = across * across >= 3 * dr * dr;
    const inQuarter =
      key === "ArrowRight"
        ? sideways && across > 0
        : key === "ArrowLeft"
          ? sideways && across < 0
          : key === "ArrowUp"
            ? !sideways && dr < 0
            : !sideways && dr > 0;
    if (!inQuarter) continue;
    const d = across * across + 3 * dr * dr;
    if (d < bestD) {
      bestD = d;
      best = i;
    }
  }
  return best;
}

/** The region whose seat hex centre is nearest a map point (on a tie, the lower code). */
export function nearestRegionTo(data: FirstStage, p: Point): number {
  const regions = data.regions.regions;
  let best = -1;
  let bestD = Infinity;
  for (let i = 0; i < regions.length; i++) {
    const h = regions[i].seatHex;
    const c = hexCentre(data.hexes.q[h], data.hexes.r[h]);
    const d = (c.x - p.x) ** 2 + (c.y - p.y) ** 2;
    if (d < bestD) {
      bestD = d;
      best = i;
    }
  }
  return best;
}
