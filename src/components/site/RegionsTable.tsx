"use client";

// The table of all regions on `/regions` (PHASES 5.2b, ruling 2). Every row is in the page's HTML,
// sorted by Region, A to Z, so it reads with JavaScript off; once the page has hydrated, the button
// in each heading sorts by that column (src/lib/table.ts). The table scrolls sideways inside a box
// that takes the pointer itself (shared ruling 6), with the Region column held at its left.
import { useMemo, useState, useSyncExternalStore } from "react";
import {
  nextSort,
  sortedRows,
  type RegionsTable as Table,
  type SortDirection,
} from "../../lib/table";

const STICKY = "sticky left-0 z-10 bg-panel";

/**
 * The body's cells are styled from the table, not one by one: 12,240 cells each carrying a class
 * list made the page's HTML a megabyte larger. Numbers sit right, the text columns (Region, State
 * and Badge, the first three) left; the Region cell is held at the left as the box scrolls.
 */
const BODY = [
  "border-separate border-spacing-0 text-[13px] leading-[1.3]",
  "[&_tbody_td]:border-b [&_tbody_td]:border-rule [&_tbody_td]:px-2.5 [&_tbody_td]:py-1.5 [&_tbody_td]:text-right [&_tbody_td]:whitespace-nowrap",
  "[&_tbody_td:nth-child(-n+3)]:text-left",
  "[&_tbody_th]:sticky [&_tbody_th]:left-0 [&_tbody_th]:z-10 [&_tbody_th]:border-r [&_tbody_th]:border-b [&_tbody_th]:border-rule [&_tbody_th]:bg-panel [&_tbody_th]:px-2.5 [&_tbody_th]:py-1.5 [&_tbody_th]:text-left [&_tbody_th]:font-bold [&_tbody_th]:whitespace-nowrap",
  "[&_tbody_a]:text-accent-ink [&_tbody_a]:underline [&_tbody_a]:underline-offset-2",
].join(" ");

const noSubscription = () => () => {};
const hydrated = () => true;
const onServer = () => false;

export function RegionsTable({ table }: { table: Table }) {
  const [sort, setSort] = useState<{ col: number; direction: SortDirection }>({
    col: 0,
    direction: "ascending",
  });
  const order = useMemo(
    () => sortedRows(table, sort.col, sort.direction),
    [table, sort],
  );
  // For a test to know the buttons work: set once the page has hydrated.
  const ready = useSyncExternalStore(noSubscription, hydrated, onServer);

  return (
    <div
      data-testid="regions-scroll"
      className="mt-6 touch-auto overflow-x-auto overscroll-x-contain border-y-2 border-ink"
    >
      <table
        data-testid="regions-table"
        data-ready={ready ? "true" : undefined}
        className={BODY}
      >
        <thead>
          <tr>
            {table.columns.map((c, i) => (
              <th
                key={c.id}
                scope="col"
                aria-sort={sort.col === i ? sort.direction : undefined}
                className={`border-b-2 border-ink px-2.5 py-2 align-bottom font-normal ${
                  c.kind === "number" ? "text-right" : "text-left"
                } ${i === 0 ? `${STICKY} z-20 border-r border-r-rule` : ""}`}
              >
                <button
                  type="button"
                  onClick={() =>
                    setSort({ col: i, direction: nextSort(table, i, sort) })
                  }
                  className={`inline-flex cursor-pointer items-end gap-1 text-[13px] leading-tight font-bold text-ink ${
                    c.kind === "number"
                      ? "flex-row-reverse text-right"
                      : "text-left"
                  } ${c.period ? "min-w-[7.5rem] max-w-[10rem]" : ""}`}
                >
                  <span>{c.label}</span>
                  <span
                    aria-hidden="true"
                    className={`flex-none text-[11px] ${sort.col === i ? "text-ink" : "text-transparent"}`}
                  >
                    {sort.col === i && sort.direction === "ascending"
                      ? "▲"
                      : "▼"}
                  </span>
                </button>
                {c.period && (
                  <span className="mt-0.5 block text-[11px] leading-[1.35] text-muted">
                    {c.period}
                  </span>
                )}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {order.map((r) => {
            const row = table.rows[r];
            return (
              <tr key={row.code}>
                {row.cells.map((cell, i) =>
                  i === 0 ? (
                    <th key={i} scope="row">
                      <a href={`/?r=${row.code}`}>{cell.text}</a>
                    </th>
                  ) : (
                    <td key={i}>{cell.text}</td>
                  ),
                )}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
