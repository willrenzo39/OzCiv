// The compare view (PHASES 5.1e, ruling 3; DESIGN.md §5.7), drawn from compare.ts's model and
// nothing else. Its head names A then B, each with its letter, its diamond (9 px across: `ink` for
// A, `pip` for B), its name, its where-line and its badge's name; the letters and the order carry
// the meaning, so it does not rest on colour, and both names are `ink`. Its body is the six yields
// as a table, a column for each region, then the seven groups: each row's track has the fixed tick
// at the middle and the two diamonds, "national median" and its value, and the two values at the
// right, A's over B's, each after its letter. A row opens its source note.
import { useId, useState } from "react";
import type {
  CompareModel,
  CompareRow,
  CompareSide,
  CompareValue,
} from "../../lib/compare";
import { Icon } from "../map/Icon";
import { SourceNote } from "./SourceNote";

const DISPLAY = "font-[family-name:var(--font-display)]";
const CAPS = `${DISPLAY} uppercase tracking-[0.09em] [font-stretch:82%]`;
const H3 = `${CAPS} m-0 border-b-2 border-ink pb-1 text-[11px] font-bold`;
const MISSING = new Set(["no data", "not applicable"]);

type Letter = "A" | "B";

/** A diamond 9 px across: `ink` for A, `pip` for B. */
function Diamond({
  letter,
  className = "",
}: {
  letter: Letter;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      data-testid={`diamond-${letter.toLowerCase()}`}
      className={`block size-[9px] [clip-path:polygon(50%_0,100%_50%,50%_100%,0_50%)] ${letter === "A" ? "bg-ink" : "bg-pip"} ${className}`}
    />
  );
}

function Entry({ letter, side }: { letter: Letter; side: CompareSide }) {
  return (
    <div
      data-testid={`compare-${letter.toLowerCase()}`}
      className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-2 pt-1.5 first:pt-0"
    >
      <span className="flex items-center gap-1.5 pt-[3px]">
        <b
          data-testid="letter"
          className={`${DISPLAY} text-[13px] leading-none font-bold`}
        >
          {letter}
        </b>
        <Diamond letter={letter} />
      </span>
      <div>
        <h2
          tabIndex={-1}
          className={`outline-none ${DISPLAY} m-0 text-[20px] leading-[1.1] font-bold tracking-[0.02em] uppercase [font-stretch:80%]`}
        >
          {side.name}
        </h2>
        <p className={`${CAPS} text-[10.5px] text-muted`}>{side.where}</p>
        <p className="text-[12px] leading-[1.35]">{side.badge}</p>
      </div>
    </div>
  );
}

/** The compare view's head: A's entry, then B's. */
export function CompareHead({ model }: { model: CompareModel }) {
  return (
    <div data-testid="compare-head" className="pr-[120px]">
      <Entry letter="A" side={model.a} />
      <Entry letter="B" side={model.b} />
    </div>
  );
}

function Value({
  letter,
  value,
  block,
}: {
  letter: Letter;
  value: CompareValue;
  block?: boolean;
}) {
  const missing = MISSING.has(value.value);
  return (
    <span
      data-testid={`value-${letter.toLowerCase()}`}
      className={`block ${block ? "text-[13px] leading-[1.35]" : "text-right text-[15px] leading-[1.2]"}`}
    >
      <span className="mr-1.5 text-[11px] font-normal text-muted">
        {letter}
      </span>
      <span className={missing ? "text-muted" : block ? "" : "font-bold"}>
        {value.value}
      </span>
      {value.chip && (
        <span className="ml-1.5 inline-block rounded-[99px] border border-ink px-1.5 align-[1px] text-[10.5px] leading-[1.35] font-normal">
          {value.chip}
        </span>
      )}
    </span>
  );
}

function Row({ row }: { row: CompareRow }) {
  const [open, setOpen] = useState(false);
  const noteId = useId();
  const text = row.kind === "text";
  const track = !text && (row.a.position !== null || row.b.position !== null);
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
          <span>
            <Value letter="A" value={row.a} />
            <Value letter="B" value={row.b} />
          </span>
        )}
        {text && (
          <span className="col-span-2 mt-0.5">
            <Value letter="A" value={row.a} block />
            <Value letter="B" value={row.b} block />
          </span>
        )}
        {track && (
          <span
            data-testid="track"
            className="relative col-span-2 mt-[7px] mb-[5px] block h-[5px] bg-track"
          >
            <span className="absolute -top-[3px] -bottom-[3px] left-1/2 w-[2px] -translate-x-1/2 bg-ink" />
            {(["A", "B"] as const).map((letter) => {
              const position = (letter === "A" ? row.a : row.b).position;
              return position === null ? null : (
                <span
                  key={letter}
                  className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2"
                  style={{ left: `${position}%` }}
                >
                  <Diamond letter={letter} />
                </span>
              );
            })}
          </span>
        )}
        {row.median && (
          <span className="col-span-2 text-right text-[11px] leading-[1.35] text-muted">
            {row.median}
          </span>
        )}
      </button>
      {open && <SourceNote id={noteId} note={row.source} className="mb-2" />}
    </div>
  );
}

/**
 * The compare view's body: the six yields as a table, then the seven groups. A yield's name is a
 * button that shows its note under the table, one at a time; the same name again closes it (5.3a,
 * ruling 8).
 */
export function CompareBody({ model }: { model: CompareModel }) {
  const [open, setOpen] = useState<string | null>(null);
  const noteId = useId();
  const shown = model.yields.find((y) => y.id === open) ?? null;
  return (
    <>
      <table className="mx-(--pad) mt-3.5 w-[calc(100%-2*var(--pad))] border-collapse rounded-[3px] border-2 border-ink text-center">
        <thead>
          <tr className={`${DISPLAY} text-[13px] font-bold`}>
            <td />
            {(["A", "B"] as const).map((letter) => (
              <th key={letter} scope="col" className="py-1">
                <span className="inline-flex items-center gap-1.5">
                  {letter}
                  <Diamond letter={letter} />
                </span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {model.yields.map((y) => (
            <tr key={y.id} className="border-t border-rule">
              <th
                scope="row"
                className={`${DISPLAY} relative py-1.5 pl-2 text-left text-[10px] font-normal tracking-[0.02em] text-muted uppercase [font-stretch:82%]`}
              >
                <button
                  type="button"
                  aria-expanded={open === y.id}
                  aria-controls={open === y.id ? noteId : undefined}
                  onClick={() => setOpen((o) => (o === y.id ? null : y.id))}
                  // The whole cell is the target: a layer over it, out of the flow, so no box of
                  // the table changes (ruling 8).
                  className="cursor-pointer text-left uppercase after:absolute after:inset-0 after:content-['']"
                >
                  <Icon
                    name={y.icon}
                    className="mr-1.5 inline-block size-[15px] align-[-3px] text-ink"
                  />
                  {y.name}
                </button>
              </th>
              {[y.a, y.b].map((v, i) => {
                const none = !Number.isFinite(Number(v.number));
                return (
                  <td key={i} className="py-1.5">
                    <span
                      className={`${DISPLAY} block text-[20px] leading-none [font-stretch:84%] ${none ? "font-normal text-muted" : "font-bold"}`}
                    >
                      {v.number}
                    </span>
                    <span
                      className={`mt-0.5 block text-[10.5px] leading-[1.15] ${none ? "text-muted" : ""}`}
                    >
                      <span className="block whitespace-nowrap">{v.value}</span>
                      <span className="block">{y.caption}</span>
                    </span>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      {shown && (
        <SourceNote
          id={noteId}
          testId="compare-yield-note"
          note={shown.source}
          className="mx-(--pad) mt-1.5"
        />
      )}
      {model.groups.map((g) => (
        <section key={g.name} className="mx-(--pad) mt-4">
          <h3 className={H3}>{g.name}</h3>
          {g.rows.map((row) => (
            <Row key={row.id} row={row} />
          ))}
        </section>
      ))}
    </>
  );
}
