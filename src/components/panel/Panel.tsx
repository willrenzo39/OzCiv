// The inspect panel in the desktop and compact layouts (PHASES 5.1b; DESIGN.md §5.2 to §5.5): 5.1a's
// model drawn in §5.2 and §5.3's order, and nothing worked out here. It lies over the right 404 px
// of the map element, above the map's controls; its body scrolls inside it and takes the pointer
// itself (ruling 3). The mock's panel (design/mock.html) is matched, not imported.
import {
  useEffect,
  useRef,
  type MouseEvent,
  type Ref,
  type RefObject,
} from "react";
import type { IconName } from "../../lib/icons";
import type { PanelModel } from "../../lib/panel";
import { DOUBLE_CLICK_MS } from "../map/camera";
import { Icon } from "../map/Icon";
import { MetricRow } from "./MetricRow";
import { Yields } from "./Yields";

const DISPLAY = "font-[family-name:var(--font-display)]";
const CAPS = `${DISPLAY} uppercase tracking-[0.09em] [font-stretch:82%]`;
const H3 = `${CAPS} m-0 border-b-2 border-ink pb-1 text-[11px] font-bold`;

/** DESIGN.md §2.7's `rise`: the head at 0, the badge at 40 ms, the next two at 80, the rest at 120. */
const rise = (ms: number) => ({
  className: "rise",
  style: { animationDelay: `${ms}ms` },
});

export function Panel({
  model,
  onClose,
  panelRef,
  mapPressedAt,
}: {
  model: PanelModel;
  onClose: () => void;
  panelRef?: Ref<HTMLElement>;
  /** When the last press on the map went down (an event's timeStamp), or −Infinity. */
  mapPressedAt: RefObject<number>;
}) {
  const r0 = rise(0);
  const r40 = rise(40);
  const r80 = rise(80);
  const r120 = rise(120);
  // Ruling 1: a double click whose second click lands on the panel the first one opened is one
  // click. The panel is mounted afresh for each region; a click on it within a double click's time
  // of the press on the map that opened it is that second click, and does nothing.
  const opened = useRef(Infinity);
  useEffect(() => {
    opened.current = performance.now();
  }, []);
  const swallowSecondClick = (e: MouseEvent) => {
    const press = mapPressedAt.current;
    if (press <= opened.current && e.timeStamp - press < DOUBLE_CLICK_MS) {
      e.preventDefault();
      e.stopPropagation();
    }
  };
  return (
    <aside
      ref={panelRef}
      onClickCapture={swallowSecondClick}
      aria-label="Region"
      data-testid="panel"
      data-region={model.code}
      data-sheet=""
      className="absolute inset-y-0 right-0 z-30 flex w-[404px] flex-col border-l-2 border-ink bg-panel text-ink"
    >
      {/* Ruling 3 as amended: the head (where-line, name, places, Close) does not scroll; the body
          under it does. 5.1c's sheet keeps the same two siblings. */}
      <div
        className={`relative flex-none px-5 pt-4 pb-3.5 ${r0.className}`}
        style={r0.style}
      >
        <p className={`${CAPS} pr-10 text-[10.5px] text-muted`}>
          {model.head.where}
        </p>
        <h2
          className={`${DISPLAY} mt-[3px] mb-0.5 pr-10 text-[30px] leading-[1.08] font-bold tracking-[0.02em] uppercase [font-stretch:80%]`}
        >
          {model.head.name}
        </h2>
        {model.head.aka && (
          <p className="text-[13px] text-muted">{model.head.aka}</p>
        )}
        <button
          type="button"
          aria-label="Close panel"
          onClick={onClose}
          className="absolute top-2.5 right-3 flex size-9 cursor-pointer items-center justify-center text-ink"
        >
          <svg
            viewBox="0 0 12 12"
            aria-hidden="true"
            className="size-[12px]"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          >
            <path d="M1 1l10 10M11 1L1 11" />
          </svg>
        </button>
      </div>

      <div
        data-testid="panel-body"
        className="pointer-events-auto min-h-0 flex-1 touch-pan-y overflow-y-auto overscroll-contain pb-5"
      >
        <div
          className={`mx-5 grid grid-cols-[52px_1fr] items-center gap-3 border-t-2 border-b border-t-ink border-b-rule py-3 ${r40.className}`}
          style={r40.style}
        >
          <span
            aria-hidden="true"
            className="grid h-[58px] w-[52px] place-items-center bg-seal text-seal-ink [clip-path:polygon(50%_0,100%_25%,100%_75%,50%_100%,0_75%,0_25%)]"
          >
            <Icon name={model.badge.icon as IconName} className="size-[26px]" />
          </span>
          <div>
            <p
              className={`${DISPLAY} text-[20px] leading-[1.1] font-bold tracking-[0.04em] uppercase [font-stretch:84%]`}
            >
              {model.badge.name}
            </p>
            <p className="mt-0.5 text-[13px] leading-[1.4]">
              {model.badge.sentence}
            </p>
          </div>
        </div>

        <details
          open
          className={`group mx-5 border-b border-rule text-[12.5px] leading-[1.4] ${r80.className}`}
          style={r80.style}
        >
          <summary className="flex cursor-pointer list-none justify-between py-2 font-bold text-accent-ink after:font-normal after:content-['+'] group-open:after:content-['–'] [&::-webkit-details-marker]:hidden">
            Why this badge
          </summary>
          {model.why.checks.map((c, i) => (
            <p
              key={i}
              data-testid="check"
              data-pass={c.pass}
              className="grid grid-cols-[18px_minmax(0,1fr)_auto] gap-1.5 border-t border-dotted border-rule py-1"
            >
              <span
                aria-hidden="true"
                className={c.pass ? "font-bold text-good" : "text-ink"}
              >
                {c.pass ? "✓" : "✗"}
              </span>
              <span>{c.text}</span>
              <b className="font-bold">{c.value}</b>
            </p>
          ))}
          <p className="pt-1.5 pb-[9px] text-[11.5px] leading-[1.35] text-muted">
            {model.why.closing} {model.why.note}
          </p>
        </details>

        {model.traits.length > 0 && (
          <ul
            className={`mx-5 mt-2.5 flex flex-wrap gap-1.5 ${r80.className}`}
            style={r80.style}
          >
            {model.traits.map((t) => (
              <li
                key={t}
                className="rounded-[99px] border border-ink px-[9px] pt-px pb-0.5 text-[11px]"
              >
                {t}
              </li>
            ))}
          </ul>
        )}

        <div className={r120.className} style={r120.style}>
          <Yields yields={model.yields} />

          {model.groups.map((g) => (
            <section key={g.name} className="mx-5 mt-4">
              <h3 className={H3}>{g.name}</h3>
              {g.rows.map((row) => (
                <MetricRow key={row.id} row={row} />
              ))}
            </section>
          ))}

          <section className="mx-5 mt-4 rounded-[3px] border border-dashed border-ink px-3 py-2.5 text-[12.5px] leading-[1.4]">
            <h3 className={`${CAPS} mb-1 text-[11px] font-bold`}>
              On this map
            </h3>
            <p>
              {model.onThisMap.sentences.join(" ")} {model.onThisMap.link}
            </p>
          </section>

          <section className="mx-5 mt-4">
            <h3 className={H3}>Nearest wonders</h3>
            <ul>
              {model.wonders.list.map((w) => (
                <li
                  key={w.id}
                  className="flex items-center gap-2 border-b border-rule py-1.5 text-[13px]"
                >
                  <Icon
                    name={w.icon}
                    className="size-[15px] flex-none text-accent-ink"
                  />
                  {w.name}
                  <span className="ml-auto text-right text-[12px] text-muted">
                    {w.distance}
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-[5px] text-[11px] leading-[1.35] text-muted">
              {model.wonders.note}
            </p>
          </section>
        </div>
      </div>
    </aside>
  );
}
