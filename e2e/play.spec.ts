// The game's page on the built site (GAME-TICKETS.md, G2 rows 1 to 5, and G1 row 5), under the host's
// headers. What the page should show is worked out here by the engine, which results.test.ts holds to
// the simulation's results file; the struck and warned places and the shares are that file's own.
import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { boardFile, makeBoard, SUPPLIES, type Supply } from "../src/game/board";
import { endTurn, lookAt, openGame, type Look } from "../src/game/look";
import { siteData } from "../src/test/site-files";

type SeedResults = {
  seed: number;
  disruptions: string[][];
  parShares: number[];
  idleShares: number[];
};
const { seeds } = JSON.parse(
  readFileSync("src/game/testdata/results.json", "utf8"),
) as { seeds: SeedResults[] };
const resultsOf = (seed: number) => seeds.find((s) => s.seed === seed)!;
const board = makeBoard(boardFile(siteData()).places);

const WINDOW = { width: 1440, height: 900 };
const par = (page: Page) => page.getByTestId("par");
const endTurnButton = (page: Page) =>
  page.getByRole("button", { name: "End turn", exact: true });
const average = (shares: number[], turns: number) =>
  (shares.slice(0, turns).reduce((a, b) => a + b, 0) / turns).toFixed(1);
const percent = (part: number) =>
  part >= 1 - 1e-9
    ? "100%"
    : part === 0
      ? "0%"
      : `${Math.min(99, Math.max(1, Math.round(part * 100)))}%`;

async function open(page: Page, seed = 22) {
  await page.goto(`/play?seed=${seed}&v=1`);
  await expect(page.getByTestId("board")).toHaveAttribute("data-ready", "true");
}

test.describe("in a window wide enough", () => {
  test.skip(({ isMobile }) => isMobile, "the game needs 1,280 px");
  test.use({ viewport: WINDOW });

  for (const seed of [22, 5001])
    test(`seed ${seed}: twenty turns of doing nothing show the file's shares, struck and warned places, averages and score`, async ({
      page,
    }) => {
      const file = resultsOf(seed);
      const warnedIn = (turn: number) => file.disruptions[turn - 1] ?? [];
      const sorted = (codes: string[]) => [...codes].sort().join(" ");
      await open(page, seed);
      await expect(par(page)).toHaveText(
        `Final par ${average(file.parShares, 20)}`,
        { timeout: 10_000 },
      );
      for (let turn = 1; turn <= 20; turn++) {
        await expect(page.getByTestId("turn")).toHaveText(`Turn ${turn} of 20`);
        const map = page.getByTestId("board");
        await expect(map).toHaveAttribute("data-turn", String(turn));
        const struck = [...warnedIn(turn - 1), ...warnedIn(turn - 2)];
        await expect(map).toHaveAttribute("data-struck", sorted(struck));
        await expect(map).toHaveAttribute(
          "data-warned",
          sorted(warnedIn(turn)),
        );
        const names = (codes: string[]) =>
          codes.map((c) => board.places.find((p) => p.code === c)!.name);
        // The report names the same places as the map marks, and the list tags them.
        const report = page.getByTestId("report").getByRole("button");
        expect((await report.allTextContents()).sort()).toEqual(
          names([...struck, ...warnedIn(turn)]).sort(),
        );
        const list = page.getByRole("list", { name: "Places" });
        await expect(list.getByText("Struck", { exact: true })).toHaveCount(
          struck.length,
        );
        await expect(list.getByText("Warned", { exact: true })).toHaveCount(
          warnedIn(turn).length,
        );
        await endTurnButton(page).click();
        await expect(page.getByTestId("last-share")).toContainText(
          `Turn ${turn}: ${file.idleShares[turn - 1].toFixed(1)}% of people served`,
        );
        await expect(page.getByTestId("averages")).toHaveText(
          `You ${average(file.idleShares, turn)} · Par ${average(file.parShares, turn)} after ${turn} ${turn === 1 ? "turn" : "turns"}`,
        );
      }
      await expect(endTurnButton(page)).toHaveCount(0);
      const result = page.getByTestId("result");
      await expect(result).toContainText("You finished below par.");
      await expect(result).toContainText(
        `Your score${average(file.idleShares, 20)}`,
      );
      await expect(result).toContainText(`Par${average(file.parShares, 20)}`);
    });

  test("the details of all 157 places agree with the engine, on turn 1 and with places struck", async ({
    page,
  }) => {
    test.setTimeout(90_000);
    await open(page);
    const game = openGame(board, 22);
    const check = async (look: Look) => {
      // Picked and read in one go in the page: 157 places by single steps would take minutes.
      const seen = await page.evaluate(async () => {
        const settled = () =>
          new Promise((r) => setTimeout(() => requestAnimationFrame(r), 0));
        const details = () =>
          document.querySelector<HTMLElement>('[data-testid="details"]');
        const all: Record<string, string[]> = {};
        const count = document.querySelectorAll("[data-place]").length;
        for (let i = 0; i < count; i++) {
          document.querySelector<HTMLElement>(`[data-place="${i}"]`)!.click();
          while (!details()) await settled();
          const box = details()!;
          const supplies = [...box.querySelectorAll("[data-supply]")];
          all[box.querySelector("h2")!.textContent!] = [
            box.querySelector('[data-testid="served"]')!.textContent!,
            ...supplies.map((s) => s.textContent!),
          ];
          box.querySelector("button")!.click();
          while (details()) await settled();
        }
        return all;
      });
      const expected = Object.fromEntries(
        board.places.map((place, i) => {
          const names = ["Food", "Production", "Science"];
          const scarce = names.filter(
            (_, k) =>
              game.needMet(i, k as Supply) <= game.served(i) + 1e-9 &&
              !game.isFullyServed(i),
          );
          const why = game.isStruck(i)
            ? "It is struck, so nobody here is served."
            : scarce.length === 0
              ? "Nothing holds it back."
              : scarce.length === 1
                ? `${scarce[0]} holds it back.`
                : `${scarce.slice(0, -1).join(", ")} and ${scarce.at(-1)} hold it back.`;
          return [
            place.name,
            [
              `${percent(game.served(i))} served. ${why}`,
              ...SUPPLIES.map((_, supply) => {
                const k = supply as Supply;
                const cost = game.cost({ kind: "step", place: i, supply: k });
                const raise =
                  cost === Infinity
                    ? "It cannot be raised further."
                    : `Raising it by 1 costs ${cost}.`;
                return `${names[k]}${percent(game.needMet(i, k))} of need metGame yield ${game.level(i, k)}. ${raise}`;
              }),
            ],
          ];
        }),
      );
      expect(Object.keys(seen)).toHaveLength(157);
      expect(seen).toEqual(expected);
      expect(look.places).toHaveLength(157);
    };
    await check(lookAt(game));
    for (let turn = 1; turn < 5; turn++) {
      endTurn(game);
      await endTurnButton(page).click();
    }
    const look = lookAt(game);
    expect(look.places.filter((p) => p.struck).length).toBeGreaterThan(0);
    await check(look);
  });

  test("the list, a place's details and End turn work by keyboard alone, and nothing pops up", async ({
    page,
  }) => {
    await open(page);
    const focused = page.locator(":focus");
    const search = page.getByRole("textbox", { name: "Search places" });
    // From the top of the page: the wordmark, the search, one stop for the whole list.
    await page.keyboard.press("Tab");
    await page.keyboard.press("Tab");
    await expect(search).toBeFocused();
    await page.keyboard.press("Tab");
    const first = (await focused.textContent())!;
    await page.keyboard.press("ArrowDown");
    await expect(focused).not.toHaveText(first);
    await page.keyboard.press("Shift+Tab");
    await expect(search).toBeFocused();
    await page.keyboard.type("perth");
    await page.keyboard.press("ArrowDown");
    await expect(focused).toContainText("Perth");
    await page.keyboard.press("Enter");
    const details = page.getByTestId("details");
    await expect(details.getByRole("heading", { name: "Perth" })).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(details).toHaveCount(0);
    await expect(focused).toContainText("Perth");
    for (let i = 0; i < 20; i++) {
      await page.keyboard.press("Tab");
      if ((await focused.textContent()) === "End turn") break;
    }
    await expect(endTurnButton(page)).toBeFocused();
    for (let turn = 1; turn <= 20; turn++) {
      await page.keyboard.press("Enter");
      await expect(page.getByRole("dialog")).toHaveCount(0);
      if (turn < 20) {
        await expect(page.getByTestId("turn")).toHaveText(
          `Turn ${turn + 1} of 20`,
        );
        await expect(endTurnButton(page)).toBeFocused();
      }
    }
    await expect(page.getByTestId("result").getByRole("heading")).toBeFocused();
  });

  test("a place is picked on the map, a drag and the sea pick nothing", async ({
    page,
  }) => {
    await open(page);
    const box = (await page.getByTestId("board").boundingBox())!;
    const details = page.getByTestId("details");
    const middle = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
    await page.mouse.move(middle.x, middle.y);
    await page.mouse.down();
    await page.mouse.move(middle.x + 30, middle.y, { steps: 4 });
    await page.mouse.up();
    await expect(details).toHaveCount(0);
    await page.mouse.click(middle.x, middle.y);
    await expect(details).toBeVisible();
    await page.mouse.click(box.x + 6, box.y + 6);
    await expect(details).toHaveCount(0);
  });

  test("the page answers a click while par is being worked out", async ({
    page,
  }) => {
    // From the moment the page says that par is being worked out to the first look that finds it
    // ready, so that a freeze which ends with par on the page counts in full.
    type Seen = { from: number; to: number; late: number[]; stall: number };
    await page.addInitScript(() => {
      const seen: Seen = { from: 0, to: 0, late: [], stall: 0 };
      (window as unknown as { seen: Seen }).seen = seen;
      let last = 0;
      const look = () => {
        const now = performance.now();
        const state = document
          .querySelector('[data-testid="par"]')
          ?.getAttribute("data-state");
        if (!state || seen.to) return;
        if (!seen.from) seen.from = last = now;
        seen.stall = Math.max(seen.stall, now - last);
        last = now;
        if (state !== "working") seen.to = now;
      };
      setInterval(look, 10);
      addEventListener("click", (event) => {
        const answered = performance.now();
        const during =
          seen.from > 0 &&
          event.timeStamp >= seen.from &&
          (!seen.to || event.timeStamp < seen.to);
        if (during) seen.late.push(answered - event.timeStamp);
        look();
      });
    });
    await page.goto("/play?seed=22&v=1", { waitUntil: "commit" });
    await expect(async () => {
      await page.mouse.click(400, 20);
      expect(await par(page).getAttribute("data-state", { timeout: 50 })).toBe(
        "ready",
      );
    }).toPass({ intervals: [20], timeout: 15_000 });
    await page.waitForFunction(
      () => (window as unknown as { seen: Seen }).seen.to > 0,
    );
    const seen = await page.evaluate(
      () => (window as unknown as { seen: Seen }).seen,
    );
    expect(seen.late.length).toBeGreaterThan(0);
    expect(Math.max(...seen.late)).toBeLessThan(200);
    expect(seen.stall).toBeLessThan(200);
  });

  test("a bare /play picks a seed from 1 to 9,999 and writes it into the address", async ({
    page,
  }) => {
    await page.goto("/play");
    await expect(par(page)).toBeVisible();
    const params = new URL(page.url()).searchParams;
    const seed = Number(params.get("seed"));
    expect(Number.isInteger(seed) && seed >= 1 && seed <= 9999).toBe(true);
    expect(params.get("v")).toBe("1");
    await expect(page.getByText(`Seed ${seed}`, { exact: true })).toBeVisible();
  });

  for (const [what, file, body] of [
    ["cannot be loaded", "game.v1.json", null],
    ["is malformed", "game.v1.json", '{"version":1}'],
    ["is not JSON", "game.v1.json", "<!doctype html>"],
    ["has a malformed grid", "hexes.v1.json", '{"version":1,"count":3}'],
  ] as const)
    test(`says so when the board ${what}`, async ({ page }) => {
      await page.route(`**/data/${file}`, (route) =>
        body === null
          ? route.abort()
          : route.fulfill({ contentType: "application/json", body }),
      );
      await page.goto("/play?seed=22&v=1");
      await expect(
        page.getByText("The board could not be loaded."),
      ).toBeVisible();
    });

  for (const how of ["fails", "is refused by the browser"])
    test(`plays on and says so when par's worker ${how}`, async ({ page }) => {
      await page.addInitScript((refused) => {
        window.Worker = class extends EventTarget {
          onerror: ((event: ErrorEvent) => void) | null = null;
          constructor() {
            super();
            if (refused) throw new DOMException("no workers", "SecurityError");
          }
          terminate() {}
          postMessage() {
            setTimeout(() => this.onerror?.(new ErrorEvent("error")), 0);
          }
        } as unknown as typeof Worker;
      }, how !== "fails");
      await open(page);
      await expect(par(page)).toContainText("Par could not be worked out.");
      await endTurnButton(page).click();
      await expect(page.getByTestId("averages")).toHaveText(
        `You ${average(resultsOf(22).idleShares, 1)} after 1 turn`,
      );
    });

  test("a game survives the window being made too small and wide again", async ({
    page,
  }) => {
    await open(page);
    await endTurnButton(page).click();
    await page.setViewportSize({ width: 1279, height: 900 });
    await expect(page.getByTestId("too-small")).toBeVisible();
    await expect(endTurnButton(page)).toBeHidden();
    await page.setViewportSize({ width: 1280, height: 720 });
    await expect(page.getByTestId("too-small")).toBeHidden();
    await expect(page.getByTestId("turn")).toHaveText("Turn 2 of 20");
    await expect(endTurnButton(page)).toBeInViewport();
  });
});

test("below 1,280 pixels the page says the game needs a bigger screen, and loads no board", async ({
  page,
  isMobile,
}) => {
  if (!isMobile) await page.setViewportSize({ width: 1279, height: 800 });
  const asked: string[] = [];
  page.on("request", (request) => asked.push(request.url()));
  await page.goto("/play?seed=22&v=1");
  await expect(page.getByText("The game needs a bigger screen")).toBeVisible();
  await page.waitForLoadState("networkidle");
  await expect(page.getByTestId("board")).toHaveCount(0);
  expect(asked.filter((url) => url.includes("/data/"))).toEqual([]);
});
