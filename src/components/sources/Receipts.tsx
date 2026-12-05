// The Receipts drawer, "Data & Sources" (PHASES 5.2a, rulings 1 to 4 and 9; DESIGN.md §6 item 3).
// From 900 px wide it lies at the right, 560 px wide (the window less 28 px where that is smaller),
// over the top bar and the panel, with a flat scrim over the rest; under 900 px, the sideways window
// included, it covers the whole window with no scrim. It opens and closes at once. Loaded on first
// use with `import()`, so the first load does not carry it.
//
// While it is open nothing under it hears a key: every key pressed inside it stops at its root (the
// map's keys listen on `window`), and a key pressed while the focus is somewhere else is caught on
// its way down. `Esc` closes it; `Tab` stays inside it. Its own keys (the tabs' arrows) are handled
// here too, natively, since a key stopped at the root never reaches React's listener above it.
import { useEffect, useId, useMemo, useRef, useState } from "react";
import type { SiteData } from "../../lib/data";
import {
  bendsModel,
  sourcesModel,
  type BendsModel,
  type SourceEntry,
} from "../../lib/receipts";
import { LINK, type ReceiptsTarget } from "./context";

const DISPLAY = "font-[family-name:var(--font-display)]";
const CAPS = `${DISPLAY} uppercase tracking-[0.09em] [font-stretch:82%]`;
const FINE = "text-[12px] leading-[1.4] text-muted";
/** A link that opens in a new tab with no access to this page (ruling 3). */
const OUT = { target: "_blank", rel: "noopener noreferrer" } as const;

type Tab = ReceiptsTarget["tab"];
const TABS: { id: Tab; name: string }[] = [
  { id: "sources", name: "Sources" },
  { id: "bends", name: "Where the map bends the truth" },
];

/**
 * The drawer's controls that `Tab` can reach, in order: not a control with `tabIndex` −1 (the
 * unselected tab), and nothing inside a closed `<details>` but its summary (Chromium gives those
 * boxes, but they cannot take the focus).
 */
function focusables(root: HTMLElement): HTMLElement[] {
  return [
    ...root.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), summary, [tabindex="0"]',
    ),
  ].filter((el) => {
    if (el.tabIndex < 0 || el.getClientRects().length === 0) return false;
    const closed = el.closest("details:not([open])");
    return !closed || el.parentElement === closed;
  });
}

export default function Receipts({
  data,
  target,
  onClose,
}: {
  data: SiteData;
  target: ReceiptsTarget;
  onClose: () => void;
}) {
  const [tab, setTab] = useState<Tab>(target.tab);
  const marked = target.tab === "sources" ? (target.sourceId ?? null) : null;
  const rootRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const ids = useId();
  const closeRef = useRef(onClose);
  useEffect(() => {
    closeRef.current = onClose;
  }, [onClose]);

  /** Both tabs share the body, so a tab chosen shows from its top. */
  const showTab = (next: Tab) => {
    setTab(next);
    if (bodyRef.current) bodyRef.current.scrollTop = 0;
  };

  const sources = useMemo(() => sourcesModel(data), [data]);
  const bends = useMemo(() => bendsModel(data), [data]);

  // Ruling 1: the focus goes to the heading, or to the source's entry, scrolled into view.
  useEffect(() => {
    const entry = marked
      ? bodyRef.current?.querySelector<HTMLElement>(
          `[data-source="${CSS.escape(marked)}"]`,
        )
      : null;
    if (entry && bodyRef.current) {
      const body = bodyRef.current;
      body.scrollTop +=
        entry.getBoundingClientRect().top - body.getBoundingClientRect().top;
      entry.focus({ preventScroll: true });
    } else headingRef.current?.focus({ preventScroll: true });
    // Only when it opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    const dialog = dialogRef.current;
    if (!root || !dialog) return;
    const choose = (next: Tab) => {
      showTab(next);
      tabRefs.current[TABS.findIndex((t) => t.id === next)]?.focus();
    };
    // Keys inside the drawer: its own, then stopped, so the map's never hear them.
    const onKey = (e: KeyboardEvent) => {
      e.stopPropagation();
      if (e.key === "Escape") {
        e.preventDefault();
        closeRef.current();
      } else if (e.key === "Tab") {
        // The browser's own order inside; only the two ends wrap round. The focus can also sit
        // on something no Tab reaches (the heading, an entry): before the first control, or after
        // the last, counts as that end.
        const all = focusables(dialog);
        if (all.length === 0) return;
        const at = document.activeElement as HTMLElement | null;
        const first = all[0];
        const last = all[all.length - 1];
        const before = (a: Node, b: Node) =>
          !!(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);
        if (e.shiftKey && (!at || at === first || before(at, first))) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && (!at || at === last || before(last, at))) {
          e.preventDefault();
          first.focus();
        }
      } else if (
        (e.key === "ArrowLeft" || e.key === "ArrowRight") &&
        (e.target as HTMLElement).getAttribute("role") === "tab"
      ) {
        e.preventDefault();
        const i = tabRefs.current.indexOf(e.target as HTMLButtonElement);
        choose(TABS[(i + 1) % TABS.length].id);
      }
    };
    // A key while the focus is outside the drawer (on the page's body): caught before it reaches
    // anything; Esc closes, Tab comes inside.
    const onOutsideKey = (e: KeyboardEvent) => {
      if (root.contains(e.target as Node)) return;
      // Ruling 10: the map never hears it, but only Esc and Tab are the drawer's to prevent; the
      // browser's own keys (reload, back, find) are left alone.
      e.stopImmediatePropagation();
      if (e.key === "Escape") {
        e.preventDefault();
        closeRef.current();
      } else if (e.key === "Tab") {
        e.preventDefault();
        focusables(dialog)[0]?.focus();
      }
    };
    root.addEventListener("keydown", onKey);
    window.addEventListener("keydown", onOutsideKey, true);
    return () => {
      root.removeEventListener("keydown", onKey);
      window.removeEventListener("keydown", onOutsideKey, true);
    };
  }, []);

  return (
    <div ref={rootRef} className="fixed inset-0 z-50">
      {/* The scrim: a press on it does not move the focus; its click closes the drawer. */}
      <div
        data-testid="receipts-scrim"
        aria-hidden="true"
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => onClose()}
        className="absolute inset-0 hidden touch-none bg-[rgba(8,30,37,.55)] min-[900px]:block"
      />
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={`${ids}-h`}
        tabIndex={-1}
        data-testid="receipts"
        data-tab={tab}
        className="absolute inset-0 flex flex-col bg-panel text-ink outline-none min-[900px]:left-auto min-[900px]:w-[min(560px,calc(100vw-28px))] min-[900px]:border-l-2 min-[900px]:border-ink"
      >
        <div className="relative flex-none px-5 pt-4 max-[899.98px]:px-4">
          <h2
            ref={headingRef}
            id={`${ids}-h`}
            tabIndex={-1}
            className={`${DISPLAY} pr-11 text-[26px] leading-[1.08] font-bold tracking-[0.02em] uppercase outline-none [font-stretch:80%]`}
          >
            Data &amp; Sources
          </h2>
          <button
            type="button"
            aria-label="Close Data & Sources"
            onClick={() => onClose()}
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
          <div
            role="tablist"
            aria-label="Data & Sources"
            className="mt-3 flex gap-5 border-b-2 border-ink"
          >
            {TABS.map((t, i) => {
              const on = t.id === tab;
              return (
                <button
                  key={t.id}
                  ref={(el) => {
                    tabRefs.current[i] = el;
                  }}
                  type="button"
                  role="tab"
                  id={`${ids}-tab-${t.id}`}
                  aria-selected={on}
                  aria-controls={`${ids}-panel`}
                  tabIndex={on ? 0 : -1}
                  onClick={() => showTab(t.id)}
                  className={`${CAPS} -mb-0.5 h-9 cursor-pointer border-b-[3px] text-[11.5px] font-bold ${on ? "border-accent text-ink" : "border-transparent text-muted"}`}
                >
                  {t.name}
                </button>
              );
            })}
          </div>
        </div>
        <div
          ref={bodyRef}
          id={`${ids}-panel`}
          role="tabpanel"
          aria-labelledby={`${ids}-tab-${tab}`}
          data-testid="receipts-body"
          className="pointer-events-auto min-h-0 flex-1 touch-pan-y overflow-y-auto overscroll-contain pb-6"
        >
          {tab === "sources" ? (
            <ol>
              {sources.map((s) => (
                <Entry key={s.id} entry={s} marked={s.id === marked} />
              ))}
            </ol>
          ) : (
            <Bends model={bends} />
          )}
        </div>
      </div>
    </div>
  );
}

/** One source (ruling 3). The one a source note opened at has a 3 px `accent` edge at its left. */
function Entry({ entry, marked }: { entry: SourceEntry; marked: boolean }) {
  return (
    <li
      data-source={entry.id}
      tabIndex={-1}
      className={`border-b border-l-[3px] border-b-rule px-5 py-3.5 text-[13px] leading-[1.4] outline-none max-[899.98px]:px-4 ${marked ? "border-l-accent" : "border-l-transparent"}`}
    >
      <h3 className="text-[15px] leading-[1.3] font-bold">
        <a href={entry.url} {...OUT} className={LINK}>
          {entry.title}
        </a>
      </h3>
      <p className="mt-1">{entry.line}</p>
      <p className={FINE}>{entry.method}</p>
      <p className={FINE}>{entry.covers}</p>
      {entry.notes.length > 0 && (
        <ul className="mt-1.5 list-disc pl-4 text-[12.5px]">
          {entry.notes.map((n) => (
            <li key={n}>{n}</li>
          ))}
        </ul>
      )}
      <p className={`${FINE} mt-1.5 break-words`}>{entry.credit}</p>
      {entry.files ? (
        <details className="group mt-1.5 text-[12px]">
          <summary className="flex cursor-pointer list-none justify-between py-1 font-bold text-accent-ink after:font-normal after:content-['+'_/_''] group-open:after:content-['–'_/_''] [&::-webkit-details-marker]:hidden">
            {entry.files.label}
          </summary>
          <ul>
            {entry.files.list.map((f) => (
              <li
                key={f.name}
                className="border-t border-dotted border-rule py-1 leading-[1.35]"
              >
                <a href={f.url} {...OUT} className={`${LINK} break-all`}>
                  {f.name}
                </a>{" "}
                <span className="text-muted">{f.bytes}</span>
                <span className="block font-mono text-[10.5px] break-all text-muted">
                  {f.sha256}
                </span>
              </li>
            ))}
          </ul>
        </details>
      ) : (
        entry.rows && <p className={`${FINE} mt-1.5`}>{entry.rows}</p>
      )}
    </li>
  );
}

/** "Where the map bends the truth" (ruling 4), after the mock's `.bends`. */
function Bends({ model }: { model: BendsModel }) {
  return (
    <div className="px-5 pt-3.5 text-[13px] leading-[1.4] max-[899.98px]:px-4">
      <h3 className={`${DISPLAY} text-[19px] leading-[1.15] font-bold`}>
        {model.heading}
      </h3>
      <p className="mt-1 mb-2.5 text-muted">{model.paragraph}</p>
      <table className="w-full border-collapse">
        <thead>
          <tr>
            {model.columns.map((c, i) => (
              <th
                key={c}
                scope="col"
                className={`${CAPS} border-b-2 border-ink pb-1 text-[10px] font-normal text-muted ${i === 2 ? "pr-2.5 text-right" : "text-left"}`}
              >
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {model.cities.map((c) => (
            <tr
              key={c.name}
              data-city={c.name}
              className="border-b border-rule align-middle"
            >
              <td className="py-1 pr-2">{c.name}</td>
              <td className="w-[52px] py-1 text-muted">{c.regions}</td>
              <td
                className={`${DISPLAY} w-[60px] py-1 pr-2.5 text-right text-[14px] font-bold`}
              >
                {c.drawnAt}
              </td>
              <td className="w-[46%] py-1">
                <div className="grid grid-cols-[minmax(0,1fr)_34px] items-center gap-x-1.5 gap-y-0.5 text-[11px] leading-none">
                  <span className="block">
                    <i
                      data-testid="bar-true"
                      className="block h-[5px] bg-ink"
                      style={{ width: `${c.trueShare * 100}%` }}
                    />
                  </span>
                  <span>{c.trueArea}</span>
                  <span className="block">
                    <i
                      data-testid="bar-drawn"
                      className="box-border block h-[6px] border-[1.5px] border-ink"
                      style={{ width: `${c.drawnShare * 100}%` }}
                    />
                  </span>
                  <span>{c.drawn}</span>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-1.5 flex gap-3.5 text-[11px] text-muted">
        <span className="flex items-center gap-1.5">
          <i aria-hidden="true" className="block h-[5px] w-4 bg-ink" />
          {model.key[0]}
        </span>
        <span className="flex items-center gap-1.5">
          <i
            aria-hidden="true"
            className="box-border block h-[6px] w-4 border-[1.5px] border-ink"
          />
          {model.key[1]}
        </span>
      </p>
      <ul className="mt-2.5 mb-2 list-disc pl-4">
        {model.sentences.map((s) => (
          <li key={s} className="mb-1">
            {s}
          </li>
        ))}
      </ul>
      <h4
        className={`${CAPS} mt-4 border-b-2 border-ink pb-1 text-[11px] font-bold`}
      >
        {model.notAbout.heading}
      </h4>
      <p className="mt-1.5">{model.notAbout.census}</p>
      {model.notAbout.few && <p className="mt-1">{model.notAbout.few}</p>}
      <p className="mt-1">{model.notAbout.pointer}</p>
      <p className="mt-1">
        <a href={model.notAbout.audit.url} {...OUT} className={LINK}>
          {model.notAbout.audit.text}
        </a>
      </p>
    </div>
  );
}
