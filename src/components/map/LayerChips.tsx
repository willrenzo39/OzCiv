// The layer chips (session 4.2e, ruling 2; DESIGN.md §3.6 and §8): the nine layers as a radio group
// in a row that scrolls sideways, the active chip `ink`. Compact and phone layouts only. The row
// spans the map's width, but only the chips take the pointer: the gaps between them are the map's.
import type { IconName } from "../../lib/icons";
import { LAYERS, type LayerId } from "../../lib/layers";
import { Icon } from "./Icon";
import { useLayerRadio } from "./LayerRail";

export function LayerChips({
  layer,
  onChoose,
  className = "",
}: {
  layer: LayerId | null;
  onChoose: (layer: LayerId) => void;
  className?: string;
}) {
  const { buttons, active, onKeyDown } = useLayerRadio(layer, onChoose);
  return (
    <div
      role="radiogroup"
      aria-label="Layers"
      data-testid="chips"
      onKeyDown={onKeyDown}
      className={`pointer-events-none absolute inset-x-0 z-10 flex touch-pan-x gap-1.5 overflow-x-auto pb-1 [scrollbar-width:none] ${className}`}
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
            className={`pointer-events-auto flex h-[30px] flex-none items-center gap-[5px] rounded-[99px] border border-ink pr-[11px] pl-[9px] text-[13px] whitespace-nowrap shadow-[var(--shadow-card)] ${
              on ? "bg-ink font-bold text-panel" : "bg-panel text-ink"
            }`}
          >
            <Icon name={l.icon as IconName} className="size-[14px] flex-none" />
            {l.name}
          </button>
        );
      })}
    </div>
  );
}
