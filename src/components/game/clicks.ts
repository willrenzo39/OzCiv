import type { MouseEvent } from "react";

/**
 * The second click of a double click, which a button may have to ignore: by then it may do the
 * opposite, or belong to the next line or the next turn. A key press is never one.
 */
export const isSecondClick = (e: MouseEvent) => e.detail > 1;
