// The words a page and its share card give of the site and of a region (PHASES 5.2c, rulings 1 and
// 6): the titles, which follow the selection on every map page, the home page's description, and
// the two counts the home page states, from the site files.
import { KIND_LAND, type SiteData } from "./data";
import type { PanelModel } from "./panel";

export const HOME_DESCRIPTION =
  "A hex map of Australia. Each of 340 regions is a tile carrying real public figures, each with its source.";

// PHASES 6.3a-5, ruling 1: About's and All regions' description, also their og:description.
export const ABOUT_DESCRIPTION =
  "What OzCiv is, how to read it, where the map bends the truth, and how it is made.";
export const REGIONS_DESCRIPTION =
  "All 340 regions in one table, each with its badge, its six yields and its figures. Sort by any column.";

const count = (n: number) => n.toLocaleString("en-AU");

/** The land hexes (cells of `kind` 0) and the regions, written as the page writes them: "11,329". */
export function homeCounts(data: SiteData): { hexes: string; regions: string } {
  return {
    hexes: count(data.hexes.kind.filter((k) => k === KIND_LAND).length),
    regions: count(data.regions.regions.length),
  };
}

/** The home page's title, also the title of a map page while no region is selected. */
export function homeTitle(data: SiteData): string {
  return `OzCiv: Australia in ${homeCounts(data).hexes} hexes, every number sourced`;
}

/** A region's title: its name, " · ", its badge's name, " | OzCiv". */
export function regionTitle(model: PanelModel): string {
  return `${model.head.name} · ${model.badge.name} | OzCiv`;
}
