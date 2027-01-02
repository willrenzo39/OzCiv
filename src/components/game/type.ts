// The game columns' type (DESIGN.md §2.4): a place's name as a region's in the panel, a group heading,
// and small print.
const DISPLAY = "font-[family-name:var(--font-display)]";
export const NAME = `${DISPLAY} text-[24px] leading-[1.08] font-bold tracking-[0.02em] uppercase [font-stretch:80%]`;
export const HEAD = `${DISPLAY} text-[11px] font-bold tracking-[0.09em] uppercase`;
export const SMALL = "text-[11.5px] leading-[1.35] text-muted";
/** A name that opens the place's details. */
export const LINK =
  "cursor-pointer py-0.5 text-left text-accent-ink underline underline-offset-2";
/** A small button, as beside a price. It stays in the tab order when it can do nothing. */
export const ACTION =
  "cursor-pointer flex-none rounded-[3px] border border-ink bg-transparent px-2 py-0.5 text-[12px] font-bold hover:bg-track aria-disabled:cursor-default aria-disabled:border-rule aria-disabled:font-normal aria-disabled:text-muted aria-disabled:hover:bg-transparent";
export const BUTTON = `${DISPLAY} w-full cursor-pointer rounded-[3px] border-2 border-ink bg-ink text-panel text-[15px] font-bold tracking-[0.1em] uppercase`;
