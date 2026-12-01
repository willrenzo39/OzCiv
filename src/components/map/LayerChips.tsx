// The layer chips (session 4.2e, ruling 2; DESIGN.md §3.6 and §8): the nine layers as a radio group
// in a row that scrolls sideways, the active chip `ink`. Compact and phone layouts only. The row
// spans the map's width. While it can scroll, the whole row takes the pointer (4.2g, rulings 1 and
// 3: an iPhone will not finger-scroll a container with `pointer-events: none`); when all nine chips
// fit, only the chips and the gaps between them do (4.2f, ruling 9), and beside them is the map's.
// 4.2f, rulings 7 and 8: while chips lie beyond an edge they fade out there (a mask on the row) and
// an arrow button beside the fade scrolls the row; the active chip is kept whole and in view.
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type RefObject,
} from "react";
import type { IconName } from "../../lib/icons";
import { LAYERS, type LayerId } from "../../lib/layers";
import { Icon } from "./Icon";
import { useLayerRadio } from "./LayerRail";

/** The arrow's disc and the gap before it, then the fade, from the row's side padding (ruling 7). */
const DISC = 30;
const DISC_GAP = 4;
const FADE = 24;

const reducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** The mask that fades the row's chips out at the edges with more beyond. */
function maskFor(left: boolean, right: boolean, pad: number): string {
  if (!left && !right) return "none";
  const clear = pad + DISC + DISC_GAP;
  const stops = [
    left ? `transparent ${clear}px, #000 ${clear + FADE}px` : "#000 0px",
    right
      ? `#000 calc(100% - ${clear + FADE}px), transparent calc(100% - ${clear}px)`
      : "#000 100%",
  ];
  return `linear-gradient(to right, ${stops.join(", ")})`;
}

function Chevron({ to }: { to: "left" | "right" }) {
  return (
    <svg
      viewBox="0 0 6 10"
      aria-hidden="true"
      className="h-[10px] w-[6px]"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={to === "right" ? "M1 1l4 4-4 4" : "M5 1L1 5l4 4"} />
    </svg>
  );
}

/**
 * An arrow beside a fade: a tap scrolls the row by 80% of its visible width. A sideways drag that
 * starts on it scrolls the row with the finger, as a drag on the chips does.
 */
function Arrow({
  to,
  rowRef,
  className,
}: {
  to: "left" | "right";
  rowRef: RefObject<HTMLDivElement | null>;
  className: string;
}) {
  const drag = useRef<{ x: number; scroll: number; moved: boolean } | null>(
    null,
  );
  return (
    <button
      type="button"
      aria-hidden="true"
      tabIndex={-1}
      data-testid={`chips-${to}`}
      onMouseDown={(e) => e.preventDefault()}
      onPointerDown={(e) => {
        const row = rowRef.current;
        if (!row) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        drag.current = { x: e.clientX, scroll: row.scrollLeft, moved: false };
      }}
      onPointerMove={(e) => {
        const d = drag.current;
        const row = rowRef.current;
        if (!d || !row) return;
        const dx = e.clientX - d.x;
        if (!d.moved && Math.abs(dx) < 6) return;
        d.moved = true;
        row.scrollLeft = d.scroll - dx;
      }}
      onPointerCancel={() => {
        drag.current = null;
      }}
      onClick={() => {
        const d = drag.current;
        drag.current = null;
        const row = rowRef.current;
        if (!row || d?.moved) return;
        row.scrollBy({
          left: (to === "right" ? 0.8 : -0.8) * row.clientWidth,
          behavior: reducedMotion() ? "auto" : "smooth",
        });
      }}
      className={`pointer-events-auto absolute -top-[3px] flex size-9 touch-none items-center justify-center ${className}`}
    >
      <span className="flex size-[30px] items-center justify-center rounded-full border border-ink bg-panel text-ink shadow-[var(--shadow-card)]">
        <Chevron to={to} />
      </span>
    </button>
  );
}

export function LayerChips({
  layer,
  onChoose,
  className = "",
}: {
  layer: LayerId | null;
  onChoose: (layer: LayerId) => void;
  /** Where the layout puts the row, and whether it shows (4.2e). */
  className?: string;
}) {
  const { buttons, active, onKeyDown } = useLayerRadio(layer, onChoose);
  const rowRef = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ left: false, right: false, pad: 0 });
  const placed = useRef(false);

  /** Whether more chips lie beyond each edge (more than 1 px), for the fades and the arrows. */
  const measure = useCallback(() => {
    const row = rowRef.current;
    if (!row) return;
    const max = row.scrollWidth - row.clientWidth;
    const left = row.scrollLeft > 1;
    const right = row.scrollLeft < max - 1;
    const pad = parseFloat(getComputedStyle(row).paddingLeft) || 0;
    setEdges((e) =>
      e.left === left && e.right === right && e.pad === pad
        ? e
        : { left, right, pad },
    );
  }, []);

  /** Scrolls the row so the chip is whole and clear of both fades and arrows (ruling 8). */
  const bringIntoView = useCallback((el: HTMLElement, smooth: boolean) => {
    const row = rowRef.current;
    if (!row) return;
    const pad = parseFloat(getComputedStyle(row).paddingLeft) || 0;
    const clear = pad + DISC + DISC_GAP + FADE;
    const max = row.scrollWidth - row.clientWidth;
    let to = row.scrollLeft;
    const low = el.offsetLeft + el.offsetWidth + clear - row.clientWidth;
    const high = el.offsetLeft - clear;
    if (to > high) to = high;
    if (to < low) to = low;
    to = Math.min(max, Math.max(0, to));
    if (Math.abs(to - row.scrollLeft) < 0.5) return;
    row.scrollTo({
      left: to,
      behavior: smooth && !reducedMotion() ? "smooth" : "auto",
    });
  }, []);

  useEffect(() => {
    const row = rowRef.current;
    if (!row) return;
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(row);
    row.addEventListener("scroll", measure, { passive: true });
    return () => {
      observer.disconnect();
      row.removeEventListener("scroll", measure);
    };
  }, [measure]);

  // On load and whenever the layer changes, by a chip, a number key or the address.
  useEffect(() => {
    if (layer === null) return;
    const el = buttons.current[active];
    if (!el) return;
    bringIntoView(el, placed.current);
    placed.current = true;
  }, [layer, active, buttons, bringIntoView]);

  return (
    <div className={`pointer-events-none absolute inset-x-0 z-10 ${className}`}>
      <div
        ref={rowRef}
        role="radiogroup"
        aria-label="Layers"
        data-testid="chips"
        onKeyDown={onKeyDown}
        style={{
          maskImage: maskFor(edges.left, edges.right, edges.pad),
          WebkitMaskImage: maskFor(edges.left, edges.right, edges.pad),
        }}
        className={`${
          edges.left || edges.right
            ? "pointer-events-auto"
            : "pointer-events-none"
        } relative flex touch-pan-x overflow-x-auto px-[10px] pb-1 [scrollbar-width:none] min-[900px]:px-[14px]`}
      >
        <div className="pointer-events-auto flex flex-none touch-pan-x gap-1.5">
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
                onFocus={(e) => bringIntoView(e.currentTarget, true)}
                className={`flex h-[30px] flex-none items-center gap-[5px] rounded-[99px] border border-ink pr-[11px] pl-[9px] text-[13px] whitespace-nowrap shadow-[var(--shadow-card)] ${
                  on ? "bg-ink font-bold text-panel" : "bg-panel text-ink"
                }`}
              >
                <Icon
                  name={l.icon as IconName}
                  className="size-[14px] flex-none"
                />
                {l.name}
              </button>
            );
          })}
        </div>
      </div>
      {edges.left && (
        <Arrow
          to="left"
          rowRef={rowRef}
          className="left-[7px] min-[900px]:left-[11px]"
        />
      )}
      {edges.right && (
        <Arrow
          to="right"
          rowRef={rowRef}
          className="right-[7px] min-[900px]:right-[11px]"
        />
      )}
    </div>
  );
}
