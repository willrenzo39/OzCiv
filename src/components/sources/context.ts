// What opens the Receipts drawer (PHASES 5.2a, ruling 5). The map page provides `open`; the link
// words in the legend, the pill, the panel and its source notes, and the rail's button, call it.
// In the first load: the drawer itself comes by `import()` when first opened (ruling 1).
import { createContext } from "react";

/** Which tab the drawer opens on; a source note opens it at that source's entry (ruling 3). */
export type ReceiptsTarget =
  { tab: "sources"; sourceId?: string } | { tab: "bends" };

/** Opens the drawer; `opener` takes the focus back when it closes, if it is still shown. */
export type OpenReceipts = (
  target: ReceiptsTarget,
  opener: HTMLElement | null,
) => void;

export const ReceiptsContext = createContext<OpenReceipts>(() => {});

/** Link words: underlined with a 3 px offset everywhere, as in the mock (ruling 9). */
export const LINK = "cursor-pointer underline underline-offset-3";

/**
 * The panel's link words have a box at least 36 px high (ruling 9: for a thumb), in every layout,
 * by padding a negative margin takes back, so no line of text moves. As an inline block the words
 * do not break across lines.
 */
export const TALL_LINK = `${LINK} relative inline-block -my-3 py-3 text-left`;
