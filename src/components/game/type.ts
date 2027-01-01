// The game columns' type (DESIGN.md §2.4): a place's name as a region's in the panel, a group heading,
// and small print.
const DISPLAY = "font-[family-name:var(--font-display)]";
export const NAME = `${DISPLAY} text-[24px] leading-[1.08] font-bold tracking-[0.02em] uppercase [font-stretch:80%]`;
export const HEAD = `${DISPLAY} text-[11px] font-bold tracking-[0.09em] uppercase`;
export const SMALL = "text-[11.5px] leading-[1.35] text-muted";
export const BUTTON = `${DISPLAY} w-full cursor-pointer rounded-[3px] border-2 border-ink bg-ink text-panel text-[15px] font-bold tracking-[0.1em] uppercase`;
