// The zoom buttons (session 4.2e, ruling 3; DESIGN.md §3.6): two 34 px square buttons in a card at
// the bottom right of the map. Each press changes s by 1.5 about the middle of the map area over
// `zoom-step`. Desktop and compact layouts only.
import { ZOOM_STEP_FACTOR } from "./camera";

export function ZoomButtons({
  onZoom,
  className = "",
}: {
  onZoom: (factor: number) => void;
  className?: string;
}) {
  const button =
    "grid size-[34px] place-items-center text-[19px] leading-none text-ink";
  return (
    <div
      className={`absolute right-[14px] bottom-[14px] z-10 flex-col rounded-[3px] border-2 border-ink bg-panel shadow-[var(--shadow-card)] ${className}`}
    >
      <button
        type="button"
        aria-label="Zoom in"
        onClick={() => onZoom(ZOOM_STEP_FACTOR)}
        className={button}
      >
        +
      </button>
      <button
        type="button"
        aria-label="Zoom out"
        onClick={() => onZoom(1 / ZOOM_STEP_FACTOR)}
        className={`${button} border-t border-rule`}
      >
        −
      </button>
    </div>
  );
}
