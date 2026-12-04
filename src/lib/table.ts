// The table of all regions, `/regions` (PHASES 5.2b, ruling 2; PLAN §11.1). Built from 5.1a's
// panel model, so every figure is the panel's own text, and returned as plain data: the page renders
// it at build time and its sort buttons reorder it in the browser.
import type { SiteData } from "./data";
import {
  panelModel,
  type PanelModel,
  type PanelRow,
  type SourceNote,
} from "./panel";

export type TableColumn = {
  id: string;
  /** The heading: "Region", "State", "Badge", a yield's short name, or a metric's `label`. */
  label: string;
  /** A metric's `period`, under its heading in small print; null for the other columns. */
  period: string | null;
  /** A text column sorts A to Z first; a number column largest first. */
  kind: "text" | "number";
  /**
   * A metric's or a yield's source note without its link words, for the page's "Columns" list; else
   * empty. A yield's begins with its figure line (5.3a, ruling 9).
   */
  note: string[];
};

/** A cell's text, and what it sorts by: its text, its value, or null for no value (always last). */
export type TableCell = { text: string; sort: string | number | null };

/** A region's row; `slug` gives its Region link, `/r/<slug>` (5.2c, ruling 2). */
export type TableRow = { code: string; slug: string; cells: TableCell[] };

export type RegionsTable = { columns: TableColumn[]; rows: TableRow[] };

export type SortDirection = "ascending" | "descending";

const NO_DATA = "no data";

const textColumn = (id: string, label: string): TableColumn => ({
  id,
  label,
  period: null,
  kind: "text",
  note: [],
});

/** A source note's lines without its link words: figures, sources, table, counted. */
function noteLines(note: SourceNote): string[] {
  return [
    ...note.figures,
    ...note.sources,
    ...(note.table ? [note.table] : []),
    ...(note.counted ? [note.counted] : []),
  ];
}

/** The 36 columns, from one region's panel model (every model has the same rows). */
function columnsOf(model: PanelModel, metricRows: PanelRow[]): TableColumn[] {
  return [
    textColumn("region", "Region"),
    textColumn("state", "State"),
    textColumn("badge", "Badge"),
    ...model.yields.strip.map((y): TableColumn => ({
      ...textColumn(y.id, y.name),
      kind: "number",
      note: noteLines(y.source),
    })),
    ...metricRows.map((r): TableColumn => ({
      id: r.id,
      label: r.name,
      period: r.period,
      kind: "number",
      note: noteLines(r.source),
    })),
  ];
}

const numberOrNull = (v: unknown) => (typeof v === "number" ? v : null);

/** Region `i`'s row: the panel's own text, and the site file's own value to sort by. */
function rowOf(data: SiteData, i: number, metricRows: PanelRow[]): TableRow {
  const region = data.regions.regions[i];
  const model = panelModel(data, i);
  const byId = new Map(
    model.groups.flatMap((g) => g.rows).map((r) => [r.id, r]),
  );
  const state = region.state === "OT" ? "Other Territories" : region.state;
  return {
    code: region.code,
    slug: region.slug,
    cells: [
      { text: model.head.name, sort: model.head.name },
      { text: state, sort: state },
      { text: model.badge.name, sort: model.badge.name },
      ...model.yields.strip.map((y): TableCell => {
        const n = numberOrNull(region.yields[y.id]);
        return { text: n === null ? NO_DATA : String(n), sort: n };
      }),
      ...metricRows.map((m): TableCell => {
        const row = byId.get(m.id);
        if (!row) throw new Error(`${region.code}: no row ${m.id}`);
        return { text: row.value, sort: numberOrNull(region.metrics[m.id]) };
      }),
    ],
  };
}

/** Every region's row, sorted by Region, A to Z. */
export function regionsTable(data: SiteData): RegionsTable {
  const first = panelModel(data, 0);
  // The 27 metric rows of 5.1a's ruling 4, in the panel's order: `indigenous_share` is a plain row
  // and top industries a text row, so neither is a metric row.
  const metricRows = first.groups
    .flatMap((g) => g.rows)
    .filter((r) => r.kind === "metric");
  const rows = data.regions.regions.map((_, i) => rowOf(data, i, metricRows));
  rows.sort((a, b) => byText(a.cells[0].text, b.cells[0].text));
  return { columns: columnsOf(first, metricRows), rows };
}

function byText(a: string, b: string): number {
  return a.localeCompare(b, "en");
}

/**
 * The rows' indexes sorted by column `col`. A cell with no value is last in both directions, and
 * rows that tie keep their order in `table.rows` (Region, A to Z) in both directions.
 */
export function sortedRows(
  table: RegionsTable,
  col: number,
  direction: SortDirection,
): number[] {
  const sign = direction === "ascending" ? 1 : -1;
  const order = table.rows.map((_, i) => i);
  return order.sort((i, j) => {
    const a = table.rows[i].cells[col].sort;
    const b = table.rows[j].cells[col].sort;
    if (a === null || b === null) {
      if (a === b) return i - j;
      return a === null ? 1 : -1;
    }
    const c =
      typeof a === "number" && typeof b === "number"
        ? a - b
        : byText(String(a), String(b));
    return c === 0 ? i - j : sign * c;
  });
}

/** The direction a press on column `col` gives, from the column and direction sorted by now. */
export function nextSort(
  table: RegionsTable,
  col: number,
  current: { col: number; direction: SortDirection },
): SortDirection {
  if (current.col === col)
    return current.direction === "ascending" ? "descending" : "ascending";
  return table.columns[col].kind === "text" ? "ascending" : "descending";
}
