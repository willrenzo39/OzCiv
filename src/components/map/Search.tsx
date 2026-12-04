// The search field and its list in the top bar (session 5.1d, rulings 1, 3, 7 and 8; DESIGN.md
// §5.8; the mock's `.search` is matched, not imported). A combobox: the list is a listbox of
// options, and the field's aria-expanded, aria-controls and aria-activedescendant follow it.
// What a query finds is src/lib/search.ts; choosing a result is the page's (`onChoose`).
import {
  useEffect,
  useId,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
  type Ref,
} from "react";
import type { SiteData } from "../../lib/data";
import { whereLine } from "../../lib/panel";
import {
  normalise,
  searchCounts,
  searchIndex,
  searchRegions,
} from "../../lib/search";

/** The list shows the first eight results (ruling 2). */
const SHOWN = 8;

/** What the page asks of search: whether the list is open, and to close it (ruling 8). */
export type SearchHandle = { open(): boolean; close(): void; focus(): void };

export function Search({
  data,
  onChoose,
  onEmptyEscape,
  handle,
}: {
  data: SiteData | null;
  /** A result was chosen: the region's index. */
  onChoose: (region: number) => void;
  /** `Esc` in an empty field with no list (ruling 7): the page puts the focus on the map. */
  onEmptyEscape: () => void;
  handle: Ref<SearchHandle>;
}) {
  const id = useId();
  const listId = `${id}-list`;
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);

  const index = useMemo(() => (data ? searchIndex(data) : null), [data]);
  const counts = useMemo(() => (data ? searchCounts(data) : null), [data]);
  const results = useMemo(
    () => (index ? searchRegions(index, query) : []),
    [index, query],
  );
  const shown = results.slice(0, SHOWN);
  // A query under two characters once normalised finds nothing and shows no list (ruling 2).
  const canList = index !== null && normalise(query).length >= 2;
  const listShown = open && canList;

  const openRef = useRef(false);
  useEffect(() => {
    openRef.current = listShown;
  }, [listShown]);
  useImperativeHandle(
    handle,
    () => ({
      open: () => openRef.current,
      close: () => {
        setOpen(false);
        if (document.activeElement === inputRef.current)
          inputRef.current?.blur();
      },
      focus: () => {
        inputRef.current?.focus();
        inputRef.current?.select();
      },
    }),
    [],
  );

  const choose = (i: number) => {
    const result = shown[i];
    if (!result) return;
    setQuery("");
    setOpen(false);
    setActive(0);
    onChoose(result.region);
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown" && !listShown && canList) {
      // Ruling 3 (Fable's check): ArrowDown opens a closed list, the first option active.
      e.preventDefault();
      setActive(0);
      setOpen(true);
    } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      if (!listShown || shown.length === 0) return;
      e.preventDefault();
      setActive((a) =>
        e.key === "ArrowDown"
          ? Math.min(shown.length - 1, a + 1)
          : Math.max(0, a - 1),
      );
    } else if (e.key === "Enter") {
      if (!listShown || e.nativeEvent.isComposing) return;
      e.preventDefault();
      choose(active);
    } else if (e.key === "Escape") {
      // Ruling 7: one thing at a time, and none of these clears the selection.
      e.preventDefault();
      if (listShown) setOpen(false);
      else if (query) setQuery("");
      else onEmptyEscape();
    }
  };

  const activeId =
    listShown && shown.length > 0 ? `${id}-opt-${active}` : undefined;

  return (
    <div className="flex h-8 min-w-0 flex-1 items-center gap-2 rounded-[3px] border border-chrome-rule bg-field pl-2.5 text-chrome-ink min-[900px]:relative min-[900px]:max-w-[380px]">
      <svg
        viewBox="0 0 24 24"
        aria-hidden="true"
        className="size-[15px] flex-none opacity-90"
      >
        <path
          d="M10.5 4a6.5 6.5 0 1 0 0 13a6.5 6.5 0 0 0 0-13z M15.5 15.5 20 20"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
      <input
        ref={inputRef}
        type="text"
        role="combobox"
        aria-label="Search regions and places"
        // 5.3b, ruling 5: the longest region name has 35 characters.
        maxLength={80}
        aria-autocomplete="list"
        aria-expanded={listShown}
        aria-controls={listShown ? listId : undefined}
        aria-activedescendant={activeId}
        placeholder="Search a place: try Byron"
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
        spellCheck={false}
        enterKeyHint="search"
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setActive(0);
          setOpen(true);
        }}
        onFocus={() => {
          // Ruling 3: the list opens again holding the query, the first option active.
          setActive(0);
          setOpen(true);
        }}
        onBlur={() => setOpen(false)}
        onKeyDown={onKeyDown}
        className="h-full min-w-0 flex-1 bg-transparent text-[16px] text-chrome-ink outline-none placeholder:text-chrome-ink placeholder:opacity-90 min-[900px]:text-[14px]"
      />
      {query ? (
        // Ruling 8: while the field holds text, a Clear button with a box of at least 36 × 36 px
        // empties it and leaves the focus in it.
        <button
          type="button"
          aria-label="Clear search"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => {
            setQuery("");
            setActive(0);
            inputRef.current?.focus();
          }}
          className="-my-1 flex size-9 flex-none cursor-pointer items-center justify-center text-chrome-ink"
        >
          <svg
            viewBox="0 0 12 12"
            aria-hidden="true"
            className="size-[11px]"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          >
            <path d="M1 1l10 10M11 1L1 11" />
          </svg>
        </button>
      ) : (
        <kbd
          aria-hidden="true"
          className="mr-2.5 hidden rounded-[2px] border border-current px-[5px] font-[family-name:var(--font-text)] text-[11px] opacity-55 min-[900px]:inline"
        >
          /
        </kbd>
      )}
      {listShown && counts && data && (
        // Ruling 3: a `panel` card under the field with a 2 px `ink` edge and the cards' shadow, as
        // wide as the field and at least 320 px (on a phone, from 10 px inside each edge of the
        // window), above everything else on the page. It scrolls when it is taller than the window
        // leaves it, and takes the pointer itself (shared ruling 6). A press on it keeps the focus
        // in the field, so the field does not lose it before a choice is made.
        <div
          data-testid="search-list"
          onMouseDown={(e) => e.preventDefault()}
          className="absolute top-[calc(100%+4px)] right-2.5 left-2.5 z-50 max-h-[calc(100dvh-62px)] touch-pan-y overflow-y-auto overscroll-contain rounded-[3px] border-2 border-ink bg-panel text-ink shadow-[var(--shadow-card)] min-[900px]:top-[calc(100%+6px)] min-[900px]:right-auto min-[900px]:left-[-1px] min-[900px]:w-[calc(100%+2px)] min-[900px]:max-h-[calc(100dvh-72px)] min-[900px]:min-w-[320px]"
        >
          <ul role="listbox" id={listId} aria-label="Search results">
            {shown.map((r, i) => {
              const region = data.regions.regions[r.region];
              const where = whereLine(region);
              return (
                <li
                  key={region.code}
                  id={`${id}-opt-${i}`}
                  role="option"
                  aria-selected={i === active}
                  onPointerMove={(e) => {
                    // A finger scrolling the list does not move the active option.
                    if (e.pointerType === "mouse") setActive(i);
                  }}
                  onClick={() => choose(i)}
                  className={`flex min-h-11 cursor-pointer flex-col justify-center border-b border-rule px-3 py-1.5 last:border-b-0 ${i === active ? "bg-track" : ""}`}
                >
                  <span
                    data-name
                    className="text-[14px] leading-tight font-bold"
                  >
                    {region.name}
                  </span>
                  <span className="text-[11px] leading-[1.35] text-muted">
                    {r.place ? `${r.place} · ${where}` : where}
                  </span>
                </li>
              );
            })}
          </ul>
          {results.length > SHOWN && (
            <p className="border-t border-rule px-3 py-2 text-[11px] text-muted">
              {`${results.length - SHOWN} more. Keep typing.`}
            </p>
          )}
          {results.length === 0 && (
            <div className="px-3 py-2.5">
              <p className="text-[14px] font-bold">
                No region or place matches.
              </p>
              <p className="mt-1 text-[11px] leading-[1.35] text-muted">
                {`Search knows the ${counts.regions} regions, the ${counts.places} places listed inside them and the ${counts.wonders} wonders.`}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
