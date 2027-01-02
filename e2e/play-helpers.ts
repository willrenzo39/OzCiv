// What the tests of the game's page share: the results file, the board, and where a place is drawn.
import { readFileSync } from "node:fs";
import { expect, type Page } from "@playwright/test";
import { boardFile, makeBoard } from "../src/game/board";
import { hexCentre } from "../src/lib/hex";
import { mapToScreen } from "../src/lib/view";
import { siteData } from "../src/test/site-files";

/** [turn, "route", code, code] or [turn, "step", code, supply]. */
export type Row = [number, "route" | "step", string, string];
export type SeedResults = {
  seed: number;
  startingRoutes: [string, string][];
  disruptions: string[][];
  parPurchases: Row[];
  parShares: number[];
  idleShares: number[];
};
const { seeds } = JSON.parse(
  readFileSync("src/game/testdata/results.json", "utf8"),
) as { seeds: SeedResults[] };
export const resultsOf = (seed: number) => seeds.find((s) => s.seed === seed)!;
export const board = makeBoard(boardFile(siteData()).places);

export const WINDOW = { width: 1440, height: 900 };
export const par = (page: Page) => page.getByTestId("par");
export const endTurnButton = (page: Page) =>
  page.getByRole("button", { name: "End turn", exact: true });
export const average = (shares: number[], turns: number) =>
  (shares.slice(0, turns).reduce((a, b) => a + b, 0) / turns).toFixed(1);
export const percent = (part: number) =>
  part >= 1 - 1e-9
    ? "100%"
    : part === 0
      ? "0%"
      : `${Math.min(99, Math.max(1, Math.round(part * 100)))}%`;

export async function open(page: Page, seed = 22) {
  await page.goto(`/play?seed=${seed}&v=1`);
  await expect(page.getByTestId("board")).toHaveAttribute("data-ready", "true");
}

export const placeNamed = (name: string) =>
  board.places.find((p) => p.name === name)!;
/** The view the board was last drawn at. */
export const viewOf = async (page: Page) => {
  const data = await page
    .getByTestId("board")
    .evaluate((root) => ({ ...(root as HTMLElement).dataset }));
  return { cx: Number(data.cx), cy: Number(data.cy), s: Number(data.s) };
};
/** Where the hex a place is measured from is on the page. */
export async function onPage(page: Page, name: string) {
  const box = (await page.getByTestId("board").boundingBox())!;
  const { q, r } = placeNamed(name);
  const { x, y } = hexCentre(q, r);
  const at = mapToScreen(await viewOf(page), box, x, y);
  return { x: box.x + at.x, y: box.y + at.y };
}
