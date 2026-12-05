// The inspect panel (PHASES 5.1b and 5.1c; DESIGN.md §5.2 to §5.6): 5.1a's model drawn in §5.2 and
// §5.3's order, and nothing worked out here. From 900 px wide it lies over the right 404 px of the
// map element, above the map's controls (5.1b); in a sideways window it is the same panel, 344 px
// wide, under the phone's top bar (5.1c, ruling 13); elsewhere under 900 px it is the sheet, laid out
// by globals.css alone, with a grabber that moves it between three heights (5.1c, rulings 1 and 4).
// In every arrangement the head is a sibling above the body, which scrolls inside the panel and
// takes the pointer itself. The mock's panel and sheet (design/mock.html) are matched, not imported.
import {
  Fragment,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  type Ref,
  type RefObject,
} from "react";
import type { CompareModel } from "../../lib/compare";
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
import { ReceiptsContext, TALL_LINK } from "../sources/context";
import { CompareBody, CompareHead } from "./CompareView";
import { MetricRow } from "./MetricRow";
import { SourceNote } from "./SourceNote";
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
/** The grabber's description for each height of the sheet (5.3b, ruling 7). */
const SHEET_DESCRIPTIONS: Record<SheetHeight, string> = {
  peek: "Panel at the peek",
  half: "Panel at half height",
  full: "Panel at full height",
};

/** 5.1e, ruling 2: the notice while picking. */
export const NOTICE = "Pick a second tile on the map, or search for one.";

export function Panel({
  model,
  compare,
  picking,
  onCompare,
  onShare,
  onCopy,
  sheet,
  built = false,
  onSheet,
  onDrag,
  onClose,
  panelRef,
  mapPressedAt,
}: {
  model: PanelModel;
  /** The compare view's model while comparing (5.1e), else null. */
  compare: CompareModel | null;
  /** Whether the visitor is picking a second tile (5.1e). */
  picking: boolean;
  /** Compare: start picking, end it, or close the compare view (5.1e, rulings 2 and 3). */
  onCompare: () => void;
  /** 5.2c, ruling 3: the head's Share button and the footer's Copy link, given the control pressed. */
  onShare: (opener: HTMLElement) => void;
  onCopy: (opener: HTMLElement) => void;
  /** The sheet's height while the panel is the sheet; null for the panel at the right. */
  sheet: SheetHeight | null;
  /**
   * Whether this is a region page's panel as built (5.2c, ruling 1), the same at every width: there
   * "Why this badge" is open, and where the panel is a sheet globals.css shows only its summary line
   * (5.3c, ruling 3), marked by `data-built`.
   */
  built?: boolean;
  /** The sheet is to go to a height (a tap on the grabber, a key, the end of a drag). */
  onSheet: (height: SheetHeight) => void;
  /** The sheet's top follows a drag on the grabber: its height in px. */
  onDrag: (px: number) => void;
  onClose: () => void;
  panelRef?: Ref<HTMLElement>;
  /** When the last press on the map went down (an event's timeStamp), or −Infinity. */
  mapPressedAt: RefObject<number>;
}) {
  const openReceipts = useContext(ReceiptsContext);
  const r0 = rise(0);
  const r40 = rise(40);
  const r80 = rise(80);
  const r120 = rise(120);
  // 5.1b, ruling 1: a double click whose second click lands on the panel the first one opened is
  // one click. A click on the panel within a double click's time of the press on the map that
  // opened its region is that second click (or the click a browser makes of a tap on a tile the
  // panel then covers), and does nothing. 5.1e, ruling 9: so is one after the press that chose B.
  const opened = useRef(Infinity);
  const compareCode = compare?.b.code ?? "";
  useEffect(() => {
    opened.current = performance.now();
  }, [model.code]);
  useEffect(() => {
    if (compareCode) opened.current = performance.now();
  }, [compareCode]);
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
  // "Why this badge" is open in the panel at the right and as built; closed when a region opens in
  // the sheet (5.1c, ruling 5). The panel is mounted afresh when its arrangement really changes, and
  // its content when its region does. When a region page's script takes over (5.3c, ruling 4) the
  // panel is kept, and on a phone the block closes then: CSS already showed it closed.
  const whyOpen = built || sheet === null;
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
      data-picking={picking ? "true" : ""}
      data-compare={compareCode}
      data-built={built ? "" : undefined}
      className="sheet absolute inset-y-0 right-0 z-30 flex w-[404px] flex-col border-l-2 border-ink bg-panel text-ink [--pad:20px] max-[899.98px]:top-[48px] max-[899.98px]:w-[344px] max-[899.98px]:[--pad:16px]"
    >
      {sheet && <Grabber sheet={sheet} onSheet={onSheet} onDrag={onDrag} />}
      {/* 5.1b, ruling 3 as amended: the head does not scroll; the body under it does. Its two
          buttons stay the same elements whichever view it shows (5.1e, ruling 9). */}
      <div
        data-testid="panel-head"
        className="sheet-head relative flex-none px-(--pad) pt-4 pb-3.5"
      >
        {compare ? (
          <div
            key={`${model.code}-${compareCode}`}
            className={r0.className}
            style={r0.style}
          >
            <CompareHead model={compare} />
          </div>
        ) : (
          // The name stays a child of the head itself (5.1c's tests read the head through it).
          <Fragment key={model.code}>
            <p
              className={`${CAPS} pr-[120px] text-[10.5px] text-muted ${r0.className}`}
              style={r0.style}
            >
              {model.head.where}
            </p>
            <h2
              tabIndex={-1}
              className={`sheet-name outline-none ${DISPLAY} mt-[3px] mb-0.5 pr-[120px] text-[30px] leading-[1.08] font-bold tracking-[0.02em] uppercase [font-stretch:80%] ${r0.className}`}
              style={r0.style}
            >
              {model.head.name}
            </h2>
            {model.head.aka && (
              <p
                className={`pr-[120px] text-[13px] text-muted ${r0.className}`}
                style={r0.style}
              >
                {model.head.aka}
              </p>
            )}
          </Fragment>
        )}
        {/* 5.1e, ruling 9: the Compare button to the left of the Close button, each 36 × 36 px; in
            the compare view it is the "Close compare" button. 5.2c, ruling 3: Share beside it. */}
        <div className="sheet-close absolute top-2.5 right-3 flex gap-1">
          <button
            type="button"
            aria-label={
              // 5.3b, ruling 6: what it shares does not change, only its name.
              compare ? "Share this comparison" : "Share this region"
            }
            onClick={(e) => onShare(e.currentTarget)}
            className="flex size-9 cursor-pointer items-center justify-center text-ink"
          >
            <Icon name="share" className="size-[18px]" />
          </button>
          <button
            type="button"
            aria-label={
              compare ? "Close compare" : "Compare with another region"
            }
            aria-keyshortcuts="c"
            onClick={onCompare}
            className="flex size-9 cursor-pointer items-center justify-center text-ink"
          >
            <Icon name="compare" className="size-[18px]" />
          </button>
          <button
            type="button"
            aria-label="Close panel"
            onClick={onClose}
            className="flex size-9 cursor-pointer items-center justify-center text-ink"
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
      </div>

      {/* 5.1e, ruling 2: while picking, the notice under the head; at the peek it is what shows in
          place of the badge. */}
      {picking && (
        <div
          data-testid="picking-notice"
          className="mx-(--pad) flex flex-none items-center gap-3 border-t-2 border-ink py-2"
        >
          <p className="flex-1 text-[13px] leading-[1.35]">{NOTICE}</p>
          <button
            type="button"
            onClick={onCompare}
            className={`${DISPLAY} h-9 flex-none cursor-pointer rounded-[3px] border-2 border-ink px-3 text-[13px] font-bold tracking-[0.1em] uppercase`}
          >
            Cancel
          </button>
        </div>
      )}

      {compare ? (
        <div
          key={`${model.code}-${compareCode}`}
          ref={bodyRef}
          data-testid="panel-body"
          className="sheet-body pointer-events-auto min-h-0 flex-1 touch-pan-y overflow-y-auto overscroll-contain pb-5"
        >
          <div className={r40.className} style={r40.style}>
            <CompareBody model={compare} />
          </div>
        </div>
      ) : (
        <div
          key={model.code}
          ref={bodyRef}
          data-testid="panel-body"
          className="sheet-body pointer-events-auto min-h-0 flex-1 touch-pan-y overflow-y-auto overscroll-contain pb-5"
        >
          <Badge badge={model.badge} rise={r40} />

          <details
            open={whyOpen}
            className={`sheet-why group mx-(--pad) border-b border-rule text-[12.5px] leading-[1.4] ${r80.className}`}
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
            <Yields yields={model.yields} few={model.few} />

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
                {model.onThisMap.sentences.join(" ")}{" "}
                <button
                  type="button"
                  onClick={(e) =>
                    openReceipts({ tab: "bends" }, e.currentTarget)
                  }
                  className={TALL_LINK}
                >
                  {model.onThisMap.link}
                </button>
              </p>
              <p
                data-testid="on-this-map-source"
                className="mt-[5px] text-[11px] leading-[1.35] text-muted"
              >
                {model.onThisMap.source}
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
              <p
                data-testid="wonders-source"
                className="mt-[5px] text-[11px] leading-[1.35] text-muted"
              >
                {model.wonders.source}
              </p>
            </section>
          </div>
        </div>
      )}

      {/* 5.1e, ruling 2: the footer, the desktop and compact layouts' only (from 900 px wide; a
          sideways window has none, ruling 9), fixed at the panel's foot. 5.2c, ruling 3: Copy link
          beside Compare, of equal width, outlined (the mock's `.btn` beside `.btn.pri`). */}
      <div
        data-testid="panel-foot"
        className="hidden flex-none gap-2 border-t-2 border-ink px-(--pad) pt-2.5 pb-3 min-[900px]:flex"
      >
        <button
          type="button"
          aria-keyshortcuts="c"
          onClick={onCompare}
          className={`${DISPLAY} h-[38px] flex-1 cursor-pointer rounded-[3px] border-2 border-ink bg-ink text-[13px] font-bold tracking-[0.1em] text-panel uppercase`}
        >
          {compare ? "Close compare" : "Compare"}{" "}
          <span aria-hidden="true" className="opacity-60">
            c
          </span>
        </button>
        <button
          type="button"
          onClick={(e) => onCopy(e.currentTarget)}
          className={`${DISPLAY} h-[38px] flex-1 cursor-pointer rounded-[3px] border-2 border-ink text-[13px] font-bold tracking-[0.1em] text-ink uppercase`}
        >
          Copy link
        </button>
      </div>
    </aside>
  );
}

/**
 * 5.3a, ruling 4: the badge block (the seal, the badge's name and its sentence) is one button that
 * opens the badge's note directly under it, above "Why this badge"; a second press closes it. It
 * looks as the block did: the `sheet-*` classes stay on the same elements, so the phone's sizes
 * hold, and a button's centred text is reset. The body is keyed by the region, so the note starts
 * closed for each region.
 * Its focus ring is drawn inside it: the body scrolls and would clip a ring drawn outside its top.
 */
function Badge({
  badge,
  rise,
}: {
  badge: PanelModel["badge"];
  rise: { className: string; style: { animationDelay: string } };
}) {
  const [open, setOpen] = useState(false);
  const noteId = useId();
  return (
    <>
      <button
        type="button"
        data-testid="badge"
        aria-expanded={open}
        aria-controls={open ? noteId : undefined}
        onClick={() => setOpen((o) => !o)}
        className={`sheet-badge mx-(--pad) grid w-[calc(100%-2*var(--pad))] cursor-pointer grid-cols-[52px_1fr] items-center gap-3 border-t-2 border-b border-t-ink border-b-rule py-3 text-left focus-visible:-outline-offset-2 ${rise.className}`}
        style={rise.style}
      >
        <span
          aria-hidden="true"
          className="sheet-seal grid h-[58px] w-[52px] place-items-center bg-seal text-seal-ink [clip-path:polygon(50%_0,100%_25%,100%_75%,50%_100%,0_75%,0_25%)]"
        >
          <Icon name={badge.icon as IconName} className="size-[26px]" />
        </span>
        <span className="block">
          <span
            className={`sheet-badge-name ${DISPLAY} block text-[20px] leading-[1.1] font-bold tracking-[0.04em] uppercase [font-stretch:84%]`}
          >
            {badge.name}
          </span>
          <span className="mt-0.5 block text-[13px] leading-[1.4]">
            {badge.sentence}
          </span>
        </span>
      </button>
      {open && (
        <SourceNote
          id={noteId}
          testId="badge-note"
          note={badge.source}
          className="mx-(--pad) mt-1.5"
        />
      )}
    </>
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

  const descriptionId = useId();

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
      aria-describedby={descriptionId}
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
      {/* 5.3b, ruling 7: the name stays; the description follows the sheet's height, unseen. */}
      <span id={descriptionId} className="sr-only">
        {SHEET_DESCRIPTIONS[sheet]}
      </span>
    </button>
  );
}
