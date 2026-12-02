// The layer rail (session 4.2d, ruling 2; DESIGN.md §3.6 and §8): 172 px wide at the left, one row
// per layer with its icon, name and number key, as a radio group. The active row has a 4 px
// `accent` edge. Arrow keys move the choice within the group, as a radio group's do. At its foot,
// the "Data & Sources" button (5.2a).
import { useContext, useRef, type KeyboardEvent } from "react";
import type { IconName } from "../../lib/icons";
import { LAYERS, type LayerId } from "../../lib/layers";
import { LINK, ReceiptsContext } from "../sources/context";
import { Icon } from "./Icon";

/**
 * The radio group's keys, for the rail and the chips (4.2e): arrow keys, Home and End move the
 * choice and the focus.
 */
export function useLayerRadio(
  layer: LayerId | null,
  onChoose: (layer: LayerId) => void,
) {
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const active = Math.max(
    0,
    LAYERS.findIndex((l) => l.id === layer),
  );

  const onKeyDown = (e: KeyboardEvent) => {
    const n = LAYERS.length;
    const step: Record<string, number> = {
      ArrowDown: 1,
      ArrowRight: 1,
      ArrowUp: n - 1,
      ArrowLeft: n - 1,
    };
    let next: number;
    if (e.key in step) next = (active + step[e.key]) % n;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = n - 1;
    else return;
    e.preventDefault();
    onChoose(LAYERS[next].id);
    buttons.current[next]?.focus();
  };
  return { buttons, active, onKeyDown };
}

export function LayerRail({
  layer,
  onChoose,
  className = "",
}: {
  /** Null until the map's data is in. */
  layer: LayerId | null;
  onChoose: (layer: LayerId) => void;
  /** Where the layout puts it (4.2e). */
  className?: string;
}) {
  const { buttons, active, onKeyDown } = useLayerRadio(layer, onChoose);
  const openReceipts = useContext(ReceiptsContext);

  return (
    <nav
      aria-label="Layers"
      className={`z-10 flex-col border-r-2 border-chrome-rule bg-chrome pt-[14px] text-chrome-ink ${className}`}
    >
      <h2
        id="layers-heading"
        className="mx-4 mb-2 font-[family-name:var(--font-display)] text-[10.5px] font-normal tracking-[0.09em] uppercase opacity-65"
      >
        Layers
      </h2>
      <div
        role="radiogroup"
        aria-labelledby="layers-heading"
        onKeyDown={onKeyDown}
      >
        {LAYERS.map((l, i) => {
          const on = l.id === layer;
          return (
            <button
              key={l.id}
              ref={(el) => {
                buttons.current[i] = el;
              }}
              type="button"
              role="radio"
              aria-checked={on}
              aria-keyshortcuts={String(l.key)}
              tabIndex={i === active ? 0 : -1}
              onClick={() => onChoose(l.id)}
              className={`flex h-9 w-full items-center gap-2.5 border-l-4 px-4 text-left text-[14px] ${
                on
                  ? "border-accent bg-active font-bold opacity-100"
                  : "border-transparent opacity-[0.82] hover:bg-hover hover:opacity-100"
              }`}
            >
              <Icon
                name={l.icon as IconName}
                className="size-[18px] flex-none"
              />
              <span>{l.name}</span>
              <kbd
                aria-hidden="true"
                className="ml-auto font-[family-name:var(--font-text)] text-[10.5px] opacity-45"
              >
                {l.key}
              </kbd>
            </button>
          );
        })}
      </div>
      {/* PHASES 5.2a, ruling 9: the mock's foot (`.rail .foot`, `#sources`), outside the radio group. */}
      <div className="mt-auto border-t border-chrome-rule px-4 pt-3 pb-3.5 text-[12px]">
        <button
          type="button"
          onClick={(e) => openReceipts({ tab: "sources" }, e.currentTarget)}
          className={`flex items-center gap-2 ${LINK}`}
        >
          <svg
            viewBox="0 0 24 24"
            aria-hidden="true"
            className="size-[15px] flex-none"
          >
            <path
              d="M6 3.5h9l3.5 3.5v13.5H6z M9 11h6.5 M9 14.5h6.5 M9 7.5h3"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinejoin="round"
              strokeLinecap="round"
            />
          </svg>
          Data &amp; Sources
        </button>
      </div>
    </nav>
  );
}
