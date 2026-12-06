// The six yields in one strip (5.1b, ruling 4; DESIGN.md §5.2): each cell has its icon, name, the
// number from 1 to 10, ten pips, and the real figure with its caption underneath. A cell is a button
// that shows its quantity's source note under the strip, one at a time; pressing the same cell
// again closes it. 6.1a, ruling 3: a cell is never narrower than what is in it, so in a wider font a
// long name takes the room it needs and the other cells share the rest; and where the six cannot
// fit the strip at all, the last of them take a second row. Each cell grows from a base of 1 px,
// not 0: five of the six have a 1 px rule on the left, and a base of 0 would leave the first cell
// that much narrower than the others. 6.3a-4, ruling 1: a cell is a column, so its content starts
// at the top under its padding (a button would centre it) and a shorter caption leaves its spare
// room underneath; the six icons, names, numbers, pips and figures then line up across the strip.
import { useId, useState } from "react";
import type { PanelModel } from "../../lib/panel";
import { Icon } from "../map/Icon";
import { SourceNote } from "./SourceNote";

const DISPLAY = "font-[family-name:var(--font-display)]";

export function Yields({
  yields,
  few,
}: {
  yields: PanelModel["yields"];
  few: PanelModel["few"];
}) {
  const [open, setOpen] = useState<string | null>(null);
  const noteId = useId();
  const shown = yields.strip.find((y) => y.id === open) ?? null;
  return (
    <>
      {/* 6.3a-1, ruling 4: one line above the strip, set as the yields' own small print is. */}
      {few && (
        <p
          data-testid="few"
          className="mx-(--pad) mt-3.5 text-[11px] leading-[1.35] text-muted"
        >
          {few}
        </p>
      )}
      <div
        className={`sheet-yields mx-(--pad) ${few ? "mt-[5px]" : "mt-3.5"} flex flex-wrap rounded-[3px] border-2 border-ink`}
      >
        {yields.strip.map((y, i) => {
          const n = Number(y.number);
          const none = !Number.isFinite(n);
          return (
            <button
              key={y.id}
              type="button"
              aria-expanded={open === y.id}
              aria-controls={open === y.id ? noteId : undefined}
              onClick={() => setOpen((o) => (o === y.id ? null : y.id))}
              className={`flex min-w-min flex-[1_1_1px] cursor-pointer flex-col py-[7px] text-center ${i > 0 ? "border-l border-rule" : ""} ${open === y.id ? "bg-track" : ""}`}
            >
              <Icon name={y.icon} className="mx-auto mb-px block size-[15px]" />
              <span
                className={`${DISPLAY} block text-[10px] tracking-[0.02em] text-muted uppercase [font-stretch:82%]`}
              >
                {y.name}
              </span>
              <span
                className={`sheet-yield ${DISPLAY} mt-0.5 mb-[3px] block text-[27px] leading-none [font-stretch:84%] ${none ? "font-normal text-muted" : "font-bold"}`}
              >
                {y.number}
              </span>
              <span
                aria-hidden="true"
                className="mb-1 flex justify-center gap-px"
              >
                {Array.from({ length: 10 }, (_, k) => (
                  <i
                    key={k}
                    className={`block h-[7px] w-[3px] ${!none && k < n ? "bg-pip" : "bg-rule"}`}
                  />
                ))}
              </span>
              {/* The figure on one line; the caption wraps rather than run into the next cell. */}
              <span
                className={`block px-0.5 text-[10.5px] leading-[1.15] ${none ? "text-muted" : ""}`}
              >
                <span className="block whitespace-nowrap">{y.value}</span>
                <span className="block">{y.caption}</span>
              </span>
            </button>
          );
        })}
      </div>
      {shown && (
        <SourceNote
          id={noteId}
          testId="yield-note"
          note={shown.source}
          className="mx-(--pad) mt-1.5"
        />
      )}
      <p
        data-testid="yields-line"
        className="mx-(--pad) mt-[5px] text-[11px] leading-[1.35] text-muted"
      >
        {yields.note}
      </p>
    </>
  );
}
