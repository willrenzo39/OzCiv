// The pill (session 4.2e, ruling 2; DESIGN.md §3.6 and §8): a strip of the layer's colours and the
// first line of the on-map note. The strip is a button that opens and closes the legend card above
// the pill. The note's line opens the Receipts drawer's second tab (5.2a). Compact and phone layouts
// only. Placed by its wrapper in HexMap.tsx (6.3a-6, amendment 1), which holds Whole map above it.
import { useContext, useMemo, type Ref } from "react";
import type { FirstStage } from "../../lib/data";
import type { LayerChoice } from "../../lib/layers";
import type { View, Viewport } from "../../lib/view";
import { ReceiptsContext } from "../sources/context";
import { buildNoteCities, noteCity, noteLine, pillStrip } from "./legendModel";

const DISPLAY = "font-[family-name:var(--font-display)]";

export function Pill({
  data,
  choice,
  seen,
  open,
  legendId,
  stripRef,
  onToggle,
  className = "",
}: {
  data: FirstStage;
  choice: LayerChoice;
  seen: { view: View; viewport: Viewport } | null;
  /** Whether the legend card is open. */
  open: boolean;
  legendId: string;
  /** The strip, which takes the focus when the card's close button closes it (4.2f). */
  stripRef?: Ref<HTMLButtonElement>;
  onToggle: () => void;
  className?: string;
}) {
  const strip = useMemo(() => pillStrip(data, choice), [data, choice]);
  const cities = useMemo(() => buildNoteCities(data), [data]);
  const city = seen ? noteCity(cities, seen.view, seen.viewport) : null;
  const line = noteLine(city, cities.length);
  const openReceipts = useContext(ReceiptsContext);

  return (
    <div
      data-testid="pill"
      className={`flex items-center gap-2 rounded-[3px] border-2 border-ink bg-panel px-2.5 py-1.5 text-[11.5px] leading-[1.25] text-ink shadow-[var(--shadow-card)] ${className}`}
    >
      <button
        ref={stripRef}
        type="button"
        aria-label="Legend"
        aria-expanded={open}
        aria-controls={legendId}
        onClick={onToggle}
        className="-my-1.5 flex flex-none items-center self-stretch py-1.5"
      >
        <span
          className="grid h-[10px] w-[60px] overflow-hidden rounded-[1px]"
          style={{ gridTemplateColumns: `repeat(${strip.length}, 1fr)` }}
        >
          {strip.map((c, i) => (
            <i
              key={i}
              data-testid="pill-step"
              className="block"
              style={{ background: c }}
            />
          ))}
        </span>
      </button>
      {/* PHASES 5.2a, ruling 9: the whole note line is one button (the link words alone are too
          small for a thumb); it opens "Where the map bends the truth". Ruling 10: at least 36 px high, by
          padding a negative margin takes back, so the pill's own box does not change. */}
      <button
        type="button"
        data-testid="pill-note"
        onClick={(e) => openReceipts({ tab: "bends" }, e.currentTarget)}
        className="-my-[11px] flex cursor-pointer items-baseline gap-2 py-[11px] text-left"
      >
        <span
          className={`${DISPLAY} flex-none rounded-[2px] border-[1.5px] border-current px-1 text-[11px] font-bold`}
        >
          {line.chip}
        </span>
        <span>
          {line.text}{" "}
          <span className="underline underline-offset-3">{line.link}</span>
        </span>
      </button>
    </div>
  );
}
