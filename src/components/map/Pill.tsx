// The pill (session 4.2e, ruling 2; DESIGN.md §3.6 and §8): a strip of the layer's colours and the
// first line of the on-map note. The strip is a button that opens and closes the legend card above
// the pill. The note's line is plain text until 5.2. Compact and phone layouts only.
import { useMemo, type Ref } from "react";
import type { SiteData } from "../../lib/data";
import type { LayerChoice } from "../../lib/layers";
import type { View, Viewport } from "../../lib/view";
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
  data: SiteData;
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

  return (
    <div
      data-testid="pill"
      className={`absolute z-10 flex items-center gap-2 rounded-[3px] border-2 border-ink bg-panel px-2.5 py-1.5 text-[11.5px] leading-[1.25] text-ink shadow-[var(--shadow-card)] ${className}`}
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
      <p data-testid="pill-note" className="flex items-baseline gap-2">
        <span
          className={`${DISPLAY} flex-none rounded-[2px] border-[1.5px] border-current px-1 text-[11px] font-bold`}
        >
          {line.chip}
        </span>
        <span>{line.text}</span>
      </p>
    </div>
  );
}
