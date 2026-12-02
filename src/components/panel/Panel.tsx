// The inspect panel (PHASES 5.1b and 5.1c; DESIGN.md §5.2 to §5.6): 5.1a's model drawn in §5.2 and
// §5.3's order, and nothing worked out here. From 900 px wide it lies over the right 404 px of the
// map element, above the map's controls (5.1b); in a sideways window it is the same panel, 344 px
// wide, under the phone's top bar (5.1c, ruling 13); elsewhere under 900 px it is the sheet, laid out
// by globals.css alone, with a grabber that moves it between three heights (5.1c, rulings 1 and 4).
// In every arrangement the head is a sibling above the body, which scrolls inside the panel and
// takes the pointer itself. The mock's panel and sheet (design/mock.html) are matched, not imported.
import {
  Fragment,
  useEffect,
  useRef,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  type Ref,
  type RefObject,
} from "react";
import type { IconName } from "../../lib/icons";
import type { PanelModel } from "../../lib/panel";
import { DOUBLE_CLICK_MS } from "../map/camera";
import { Icon } from "../map/Icon";
import {
  nearestSheet,
  SHEET_FULL,
  SHEET_HEIGHTS,
  SHEET_PEEK,
  type SheetHeight,
} from "../map/layout";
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

/** 5.1c, ruling 4: a press released within this many px of where it went down is a tap. */
const TAP_SLOP = 6;
/** A click this soon after a drag on the grabber ends is the browser's click of that drag. */
const DRAG_CLICK_MS = 500;

export function Panel({
  model,
  sheet,
  onSheet,
  onDrag,
  onClose,
  panelRef,
  mapPressedAt,
}: {
  model: PanelModel;
  /** The sheet's height while the panel is the sheet; null for the panel at the right. */
  sheet: SheetHeight | null;
  /** The sheet is to go to a height (a tap on the grabber, a key, the end of a drag). */
  onSheet: (height: SheetHeight) => void;
  /** The sheet's top follows a drag on the grabber: its height in px. */
  onDrag: (px: number) => void;
  onClose: () => void;
  panelRef?: Ref<HTMLElement>;
  /** When the last press on the map went down (an event's timeStamp), or −Infinity. */
  mapPressedAt: RefObject<number>;
}) {
  const r0 = rise(0);
  const r40 = rise(40);
  const r80 = rise(80);
  const r120 = rise(120);
  // 5.1b, ruling 1: a double click whose second click lands on the panel the first one opened is
  // one click. A click on the panel within a double click's time of the press on the map that
  // opened its region is that second click (or the click a browser makes of a tap on a tile the
  // panel then covers), and does nothing.
  const opened = useRef(Infinity);
  useEffect(() => {
    opened.current = performance.now();
  }, [model.code]);
  const swallowSecondClick = (e: MouseEvent) => {
    const press = mapPressedAt.current;
    if (press <= opened.current && e.timeStamp - press < DOUBLE_CLICK_MS) {
      e.preventDefault();
      e.stopPropagation();
    }
  };
  // 5.1c, ruling 5: at the peek the body does not scroll and is back at its top.
  const bodyRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (sheet === "peek" && bodyRef.current) bodyRef.current.scrollTop = 0;
  }, [sheet]);
  // "Why this badge" is open in the panel at the right and closed when a region opens in the sheet
  // (5.1c, ruling 5). The panel is mounted afresh when its arrangement changes, and its content
  // when its region does.
  const whyOpen = sheet === null;
  // The `sheet-*` class names are hooks for globals.css: under the sheet's media query its rules,
  // outside Tailwind's layers, replace the utilities beside them (sizes, padding, the frame).

  return (
    <aside
      ref={panelRef}
      onClickCapture={swallowSecondClick}
      aria-label="Region"
      data-testid="panel"
      data-region={model.code}
      data-sheet={sheet ?? ""}
      className="sheet absolute inset-y-0 right-0 z-30 flex w-[404px] flex-col border-l-2 border-ink bg-panel text-ink [--pad:20px] max-[899.98px]:top-[48px] max-[899.98px]:w-[344px] max-[899.98px]:[--pad:16px]"
    >
      {sheet && <Grabber sheet={sheet} onSheet={onSheet} onDrag={onDrag} />}
      <Fragment key={model.code}>
        {/* 5.1b, ruling 3 as amended: the head (where-line, name, places, Close) does not scroll;
            the body under it does. */}
        <div
          className={`sheet-head relative flex-none px-(--pad) pt-4 pb-3.5 ${r0.className}`}
          style={r0.style}
        >
          <p className={`${CAPS} pr-10 text-[10.5px] text-muted`}>
            {model.head.where}
          </p>
          <h2
            tabIndex={-1}
            className={`sheet-name outline-none ${DISPLAY} mt-[3px] mb-0.5 pr-10 text-[30px] leading-[1.08] font-bold tracking-[0.02em] uppercase [font-stretch:80%]`}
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
            className="sheet-close absolute top-2.5 right-3 flex size-9 cursor-pointer items-center justify-center text-ink"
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
          ref={bodyRef}
          data-testid="panel-body"
          className="sheet-body pointer-events-auto min-h-0 flex-1 touch-pan-y overflow-y-auto overscroll-contain pb-5"
        >
          <div
            className={`sheet-badge mx-(--pad) grid grid-cols-[52px_1fr] items-center gap-3 border-t-2 border-b border-t-ink border-b-rule py-3 ${r40.className}`}
            style={r40.style}
          >
            <span
              aria-hidden="true"
              className="sheet-seal grid h-[58px] w-[52px] place-items-center bg-seal text-seal-ink [clip-path:polygon(50%_0,100%_25%,100%_75%,50%_100%,0_75%,0_25%)]"
            >
              <Icon
                name={model.badge.icon as IconName}
                className="size-[26px]"
              />
            </span>
            <div>
              <p
                className={`sheet-badge-name ${DISPLAY} text-[20px] leading-[1.1] font-bold tracking-[0.04em] uppercase [font-stretch:84%]`}
              >
                {model.badge.name}
              </p>
              <p className="mt-0.5 text-[13px] leading-[1.4]">
                {model.badge.sentence}
              </p>
            </div>
          </div>

          <details
            open={whyOpen}
            className={`group mx-(--pad) border-b border-rule text-[12.5px] leading-[1.4] ${r80.className}`}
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
              className={`mx-(--pad) mt-2.5 flex flex-wrap gap-1.5 ${r80.className}`}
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
              <section key={g.name} className="mx-(--pad) mt-4">
                <h3 className={H3}>{g.name}</h3>
                {g.rows.map((row) => (
                  <MetricRow key={row.id} row={row} />
                ))}
              </section>
            ))}

            <section className="mx-(--pad) mt-4 rounded-[3px] border border-dashed border-ink px-3 py-2.5 text-[12.5px] leading-[1.4]">
              <h3 className={`${CAPS} mb-1 text-[11px] font-bold`}>
                On this map
              </h3>
              <p>
                {model.onThisMap.sentences.join(" ")} {model.onThisMap.link}
              </p>
            </section>

            <section className="mx-(--pad) mt-4">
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
      </Fragment>
    </aside>
  );
}

/**
 * 5.1c, ruling 4: the grabber, a real button across the sheet's top, 36 px high, with the mock's bar
 * near its top. A tap (or Enter or Space) goes to the next height; ArrowUp and ArrowDown go one step;
 * a drag moves the sheet's top with the finger between the peek and the full height, and on release
 * the sheet goes to the nearest height. It keeps the pointer it took.
 */
function Grabber({
  sheet,
  onSheet,
  onDrag,
}: {
  sheet: SheetHeight;
  onSheet: (height: SheetHeight) => void;
  onDrag: (px: number) => void;
}) {
  const press = useRef<{
    id: number;
    y: number;
    height: number;
    box: number;
    moved: boolean;
    px: number;
  } | null>(null);
  /**
   * When the last drag ended, so a click the browser may make of it is not also a tap: one click,
   * within DRAG_CLICK_MS, is skipped.
   */
  const dragEnded = useRef(-Infinity);

  const step = (by: number) => {
    const i = SHEET_HEIGHTS.indexOf(sheet) + by;
    if (i >= 0 && i < SHEET_HEIGHTS.length) onSheet(SHEET_HEIGHTS[i]);
  };
  const end = (e: PointerEvent<HTMLButtonElement>) => {
    const p = press.current;
    if (!p || p.id !== e.pointerId) return;
    press.current = null;
    if (!p.moved) return;
    dragEnded.current = e.timeStamp;
    onSheet(nearestSheet(p.px, p.box));
  };

  return (
    <button
      type="button"
      aria-label="Resize panel"
      onPointerDown={(e) => {
        if (e.pointerType === "mouse" && e.button !== 0) return;
        // The grabber keeps the pointer it took: a second finger does nothing.
        if (press.current) return;
        const aside = e.currentTarget.parentElement;
        const box = aside?.parentElement;
        if (!aside || !box) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        dragEnded.current = -Infinity;
        const height = aside.getBoundingClientRect().height;
        press.current = {
          id: e.pointerId,
          y: e.clientY,
          height,
          box: box.getBoundingClientRect().height,
          moved: false,
          px: height,
        };
      }}
      onPointerMove={(e) => {
        const p = press.current;
        if (!p || p.id !== e.pointerId) return;
        const dy = e.clientY - p.y;
        if (!p.moved && Math.abs(dy) <= TAP_SLOP) return;
        p.moved = true;
        p.px = Math.min(
          SHEET_FULL * p.box,
          Math.max(SHEET_PEEK, p.height - dy),
        );
        onDrag(p.px);
      }}
      onPointerUp={end}
      onPointerCancel={end}
      onLostPointerCapture={end}
      onClick={(e) => {
        const afterDrag = e.timeStamp - dragEnded.current < DRAG_CLICK_MS;
        dragEnded.current = -Infinity;
        if (afterDrag) return;
        // peek to half, half to full, full to peek.
        onSheet(
          SHEET_HEIGHTS[
            (SHEET_HEIGHTS.indexOf(sheet) + 1) % SHEET_HEIGHTS.length
          ],
        );
      }}
      onKeyDown={(e: KeyboardEvent) => {
        if (e.key === "ArrowUp") step(1);
        else if (e.key === "ArrowDown") step(-1);
        else return;
        e.preventDefault();
      }}
      className="sheet-grab hidden h-9 w-full flex-none cursor-grab touch-none justify-center"
    >
      <span
        aria-hidden="true"
        className="mt-[7px] block h-1 w-[38px] rounded-[2px] bg-muted opacity-60"
      />
    </button>
  );
}
