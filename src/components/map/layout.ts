// The three layouts (session 4.2e, rulings 1, 3 and 4; DESIGN.md §8), chosen by the window's width
// alone, and the bands each reserves from the map area for the views of shared ruling 4.
// The CSS in HexMap.tsx switches at the same two widths (`min-[900px]:` and `min-[1280px]:`).
// Under 900 px the panel is a sheet or, in a sideways window, the panel at the right (5.1c).
import type { Bands } from "../../lib/view";

export type LayoutName = "desktop" | "compact" | "phone";

/** The compact layout from this width, the desktop layout from the next. */
export const COMPACT_FROM = 900;
export const DESKTOP_FROM = 1280;

const BANDS: Record<LayoutName, { top: number; bottom: number }> = {
  desktop: { top: 0, bottom: 0 },
  // The chips 10 px under the top bar, and the pill 14 px from the map's foot.
  compact: { top: 48, bottom: 52 },
  // The 48 px bar over the map and the chips under it, and the pill at the foot.
  phone: { top: 96, bottom: 52 },
};

/** The panel's width over the right of the map element, desktop and compact layouts (5.1b). */
export const PANEL_WIDTH = 404;
/** The panel's width in a sideways window (5.1c, ruling 13). */
export const SIDE_PANEL_WIDTH = 344;

/**
 * 5.1c, ruling 13: the one test of which arrangement the panel has. The sheet shows where this
 * matches; elsewhere the panel is at the right. src/app/globals.css writes the same query, and
 * layout.test.ts holds the two equal.
 */
export const SHEET_QUERY =
  "(max-width: 899.98px) and (max-aspect-ratio: 1/1), (max-width: 639.98px)";

export type Arrangement = "sheet" | "side";

/** The sheet's three heights (5.1c, ruling 1; DESIGN.md §5.6). */
export type SheetHeight = "peek" | "half" | "full";
export const SHEET_HEIGHTS: readonly SheetHeight[] = ["peek", "half", "full"];
/** The peek in px; half and full as shares of the app's own box. The CSS has the same numbers. */
export const SHEET_PEEK = 184;
export const SHEET_HALF = 0.52;
export const SHEET_FULL = 0.92;

/** A height of the sheet in px, in an app box `appHeight` px high. */
export function sheetPx(height: SheetHeight, appHeight: number): number {
  if (height === "peek") return SHEET_PEEK;
  return (height === "half" ? SHEET_HALF : SHEET_FULL) * appHeight;
}

/** The nearest of the three heights to a sheet `px` high (5.1c, ruling 4: where a drag ends). */
export function nearestSheet(px: number, appHeight: number): SheetHeight {
  let best: SheetHeight = "peek";
  for (const h of SHEET_HEIGHTS)
    if (
      Math.abs(sheetPx(h, appHeight) - px) <
      Math.abs(sheetPx(best, appHeight) - px)
    )
      best = h;
  return best;
}

/** What the bands need to know of a phone's panel: its arrangement and, for a sheet, its height. */
export type PhonePanel = {
  arrangement: Arrangement;
  sheet: SheetHeight;
  /** The app's own box's height in px, which the sheet's half and full are shares of. */
  appHeight: number;
};

export function layoutFor(windowWidth: number): LayoutName {
  if (windowWidth >= DESKTOP_FROM) return "desktop";
  if (windowWidth >= COMPACT_FROM) return "compact";
  return "phone";
}

/**
 * The bands (§7, shared ruling 3): the layout's at the top and foot, and at the right the panel's
 * while it shows. On a phone (5.1c): in a sideways window the panel's 344 px at the right; with a
 * sheet, its height plus the pill's 52 px at the foot (the half height at full, where the map is
 * hidden), the half height rounded to a whole px. Without `phone` a phone's bands are the layout's.
 */
export function bandsFor(
  windowWidth: number,
  selected: boolean,
  phone?: PhonePanel,
): Bands {
  const layout = layoutFor(windowWidth);
  const bands = BANDS[layout];
  if (layout !== "phone")
    return { ...bands, right: selected ? PANEL_WIDTH : 0 };
  if (!selected || !phone) return { ...bands, right: 0 };
  if (phone.arrangement === "side")
    return { ...bands, right: SIDE_PANEL_WIDTH };
  const sheet =
    phone.sheet === "peek"
      ? SHEET_PEEK
      : Math.round(sheetPx("half", phone.appHeight));
  return { top: bands.top, right: 0, bottom: sheet + bands.bottom };
}

/** The middle of the map area, in CSS pixels from the map element's top left: where + and − zoom. */
export function zoomButtonPoint(
  width: number,
  height: number,
  bands: Bands,
): { x: number; y: number } {
  return {
    x: (width - bands.right) / 2,
    y: bands.top + (height - bands.top - bands.bottom) / 2,
  };
}
