// A row of the seven groups (5.1b, ruling 4; DESIGN.md §5.3 and §5.4), drawn from 5.1a's model and
// nothing else. The row is a button: pressing it opens its source note under it, and pressing it
// again closes it. A row with a position has the percentile track: 5 px of `track`, filled in `pip`
// to the position, with a 2 px `ink` tick fixed at its middle.
import { useId, useState } from "react";
import type { PanelRow } from "../../lib/panel";
import { SourceNote } from "./SourceNote";

const MISSING = new Set(["no data", "not applicable"]);

function Chip({ text }: { text: string }) {
  return (
    <span className="ml-1.5 inline-block rounded-[99px] border border-ink px-1.5 align-[1px] text-[10.5px] leading-[1.35] font-normal">
      {text}
    </span>
  );
}

export function MetricRow({ row }: { row: PanelRow }) {
  const [open, setOpen] = useState(false);
  const noteId = useId();
  const missing = MISSING.has(row.value);
  const text = row.kind === "text" && !missing;
  return (
    <div data-metric={row.id} className="border-b border-rule">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={open ? noteId : undefined}
        onClick={() => setOpen((o) => !o)}
        className="grid w-full cursor-pointer grid-cols-[minmax(min-content,1fr)_auto] gap-x-2.5 py-[7px] text-left"
      >
        <span className="text-[13px] leading-[1.3]">
          {row.name}{" "}
          <span className="text-[11px] text-muted">{row.period}</span>
        </span>
        {!text && (
          <span
            className={`text-right text-[15px] leading-[1.2] ${missing ? "text-muted" : "font-bold"}`}
          >
            {row.value}
            {row.chip && <Chip text={row.chip} />}
          </span>
        )}
        {text && (
          <span className="col-span-2 mt-0.5 text-[13px] leading-[1.35]">
            {row.value}
          </span>
        )}
        {row.position !== null && (
          <span
            data-testid="track"
            className="relative col-span-2 mt-[5px] mb-[3px] block h-[5px] bg-track"
          >
            <span
              data-testid="track-fill"
              className="absolute inset-y-0 left-0 bg-pip"
              style={{ width: `${row.position}%` }}
            />
            <span
              data-testid="track-tick"
              className="absolute -top-[3px] -bottom-[3px] left-1/2 w-[2px] -translate-x-1/2 bg-ink"
            />
          </span>
        )}
        {(row.standing || row.median || row.reason) && (
          <span className="col-span-2 flex justify-between gap-3 text-[11px] leading-[1.35] text-muted">
            <span>{row.reason ?? row.standing}</span>
            {row.median && <span className="text-right">{row.median}</span>}
          </span>
        )}
        {row.parts && (
          <span className="col-span-2 mt-0.5 text-[11px] leading-[1.35]">
            {row.parts}
          </span>
        )}
        {row.partsNote && (
          <span className="col-span-2 text-[11px] leading-[1.35] text-muted">
            {row.partsNote}
          </span>
        )}
        {row.line && (
          <span className="col-span-2 text-[11px] leading-[1.35] text-muted">
            {row.line}
          </span>
        )}
      </button>
      {open && <SourceNote id={noteId} note={row.source} className="mb-2" />}
    </div>
  );
}
