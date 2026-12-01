// The three layouts (session 4.2e, rulings 1, 3 and 4; DESIGN.md §8), chosen by the window's width
// alone, and the bands each reserves from the map area for the views of shared ruling 4.
// The CSS in HexMap.tsx switches at the same two widths (`min-[900px]:` and `min-[1280px]:`).
import type { Bands } from "../../lib/view";

export type LayoutName = "desktop" | "compact" | "phone";

/** The compact layout from this width, the desktop layout from the next. */
export const COMPACT_FROM = 900;
export const DESKTOP_FROM = 1280;

const BANDS: Record<LayoutName, Bands> = {
  desktop: { top: 0, bottom: 0 },
  // The chips 10 px under the top bar, and the pill 14 px from the map's foot.
  compact: { top: 48, bottom: 52 },
  // The 48 px bar over the map and the chips under it, and the pill at the foot.
  phone: { top: 96, bottom: 52 },
};

export function layoutFor(windowWidth: number): LayoutName {
  if (windowWidth >= DESKTOP_FROM) return "desktop";
  if (windowWidth >= COMPACT_FROM) return "compact";
  return "phone";
}

export function bandsFor(windowWidth: number): Bands {
  return BANDS[layoutFor(windowWidth)];
}

/** The middle of the map area, in CSS pixels from the map element's top left: where + and − zoom. */
export function zoomButtonPoint(
  width: number,
  height: number,
  bands: Bands,
): { x: number; y: number } {
  return {
    x: width / 2,
    y: bands.top + (height - bands.top - bands.bottom) / 2,
  };
}
