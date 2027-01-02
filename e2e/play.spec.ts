// The game's page on the built site (GAME-TICKETS.md, G2 rows 1 to 5, and G1 row 5), under the host's
// headers. What the page should show is worked out here by the engine, which results.test.ts holds to
// the simulation's results file; the struck and warned places and the shares are that file's own.
import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { boardFile, makeBoard, SUPPLIES, type Supply } from "../src/game/board";
import { endTurn, lookAt, openGame } from "../src/game/look";
import { parseHex } from "../src/lib/colour";
import { hexCentre } from "../src/lib/hex";
import { MAP, UI } from "../src/lib/tokens";
import { mapToScreen } from "../src/lib/view";
import { siteData } from "../src/test/site-files";
import { expectColour, pixelAt } from "./map-helpers";

type SeedResults = {
  seed: number;
  startingRoutes: [string, string][];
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

const placeNamed = (name: string) => board.places.find((p) => p.name === name)!;
/** The view the board was last drawn at. */
const viewOf = async (page: Page) => {
  const data = await page
    .getByTestId("board")
    .evaluate((root) => ({ ...(root as HTMLElement).dataset }));
  return { cx: Number(data.cx), cy: Number(data.cy), s: Number(data.s) };
};
/** Where the hex a place is measured from is on the page. */
async function onPage(page: Page, name: string) {
  const box = (await page.getByTestId("board").boundingBox())!;
  const { q, r } = placeNamed(name);
  const { x, y } = hexCentre(q, r);
  const at = mapToScreen(await viewOf(page), box, x, y);
  return { x: box.x + at.x, y: box.y + at.y };
}
/** The centre of the hex of a place that is furthest from the one it is measured from. */
function cornerOf(name: string) {
  const { hexes, regions } = siteData();
  const place = placeNamed(name);
  const seat = hexCentre(place.q, place.r);
  const region = regions.regions.findIndex((r) => r.code === place.code);
  const away = (p: { x: number; y: number }) =>
    Math.hypot(p.x - seat.x, p.y - seat.y);
  return hexes.region
    .flatMap((of, id) =>
      of === region ? [hexCentre(hexes.q[id], hexes.r[id])] : [],
    )
    .sort((a, b) => away(b) - away(a))[0];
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
      let before = openGame(board, seed).startingShare.toFixed(1);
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
        const outOfUse = file.startingRoutes.filter((ends) =>
          ends.some((code) => struck.includes(code)),
        );
        await expect(map).toHaveAttribute(
          "data-out-of-use",
          String(outOfUse.length),
        );
        const names = (codes: string[]) =>
          codes.map((c) => board.places.find((p) => p.code === c)!.name).sort();
        // The report names the same places, each under its own heading, and the list tags their rows.
        const report = page.getByTestId("report");
        for (const [heading, codes] of [
          ["Struck now", warnedIn(turn - 1)],
          ["Struck last turn", warnedIn(turn - 2)],
          ["Warned", warnedIn(turn)],
        ] as const) {
          const group = report
            .locator("div")
            .filter({ has: page.getByRole("heading", { name: heading }) });
          expect(
            (await group.getByRole("button").allTextContents()).sort(),
            `${heading}, turn ${turn}`,
          ).toEqual(names([...codes]));
        }
        const rows = page
          .getByRole("list", { name: "Places" })
          .getByRole("button");
        for (const [tag, codes] of [
          ["Struck", struck],
          ["Warned", warnedIn(turn)],
        ] as const) {
          const tagged = rows.filter({
            has: page.getByText(tag, { exact: true }),
          });
          expect(
            (
              await tagged.locator("span:first-of-type").allTextContents()
            ).sort(),
            `tagged ${tag}, turn ${turn}`,
          ).toEqual(names([...codes]));
        }
        await endTurnButton(page).click();
        const shown = file.idleShares[turn - 1].toFixed(1);
        const moved = (Number(shown) - Number(before)).toFixed(1);
        await expect(page.getByTestId("last-share")).toHaveText(
          `Turn ${turn}: ${shown}% of people served, ${
            Number(moved) === 0
              ? "no change"
              : `${Number(moved) > 0 ? "up" : "down"} ${moved.replace("-", "")}`
          }.`,
        );
        before = shown;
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

  test("the map draws a round dark mark on a struck place and a pale triangle on a warned one", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await open(page);
    for (let turn = 1; turn < 5; turn++) await endTurnButton(page).click();
    const map = page.getByTestId("board");
    await expect(map).toHaveAttribute("data-turn", "5");
    await expect(page.getByTestId("last-share")).toContainText("Turn 4:");
    const marked = async (attribute: string) =>
      Promise.all(
        (await map.getAttribute(attribute))!
          .split(" ")
          .map((code) =>
            onPage(page, board.places.find((p) => p.code === code)!.name),
          ),
      );
    const struck = await marked("data-struck");
    const warned = await marked("data-warned");
    // A mark that touches another may be partly under it.
    const clear = (at: { x: number; y: number }) =>
      [...struck, ...warned].filter(
        (o) => Math.hypot(o.x - at.x, o.y - at.y) < 18,
      ).length === 1;
    expect(struck.filter(clear).length).toBeGreaterThan(0);
    expect(warned.filter(clear).length).toBeGreaterThan(0);
    // Beside the cross, and beside the triangle's stroke.
    for (const { x, y } of struck.filter(clear))
      expectColour(await pixelAt(page, x + 5, y), parseHex(UI.ink), 8);
    for (const { x, y } of warned.filter(clear))
      expectColour(
        await pixelAt(page, x + 3.5, y + 2),
        parseHex(MAP.select),
        8,
      );
  });

  test("the details of all 157 places agree with the engine, on turn 1 and with places struck", async ({
    page,
  }) => {
    test.setTimeout(90_000);
    await open(page);
    const game = openGame(board, 22);
    const check = async () => {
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
    };
    await check();
    for (let turn = 1; turn < 5; turn++) {
      endTurn(game);
      await endTurnButton(page).click();
    }
    expect(lookAt(game).places.some((p) => p.struck)).toBe(true);
    await check();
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

  test("coming back to a search that leaves the place out puts the focus in the search", async ({
    page,
  }) => {
    await open(page);
    const search = page.getByRole("textbox", { name: "Search places" });
    await search.fill("perth");
    const report = page.getByTestId("report").getByRole("button").first();
    await expect(report).not.toHaveText("Perth");
    await report.press("Enter");
    await expect(page.getByTestId("details")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(search).toBeFocused();
  });

  test("a place is picked on the map where it is drawn, a drag moves the map, and the sea picks nothing", async ({
    page,
  }) => {
    await open(page);
    const details = page.getByTestId("details");
    const heading = details.getByRole("heading", { level: 2 });
    const alice = await onPage(page, "Alice Springs");
    await page.mouse.move(alice.x, alice.y);
    await page.mouse.down();
    await page.mouse.move(alice.x + 90, alice.y + 40, { steps: 6 });
    await page.mouse.up();
    await expect(details).toHaveCount(0);
    await expect
      .poll(async () => {
        const now = await onPage(page, "Alice Springs");
        return [now.x - alice.x, now.y - alice.y].map(Math.round);
      })
      .toEqual([90, 40]);
    await page.mouse.click(alice.x + 90, alice.y + 40);
    await expect(heading).toHaveText("Alice Springs");
    const box = (await page.getByTestId("board").boundingBox())!;
    await page.mouse.click(box.x + 6, box.y + 6);
    await expect(details).toHaveCount(0);
  });

  test("picking on the map leaves the view where it is, and picking from the list brings a place off the map to its middle", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await open(page);
    const details = page.getByTestId("details");
    const map = page.getByTestId("board");
    const box = (await map.boundingBox())!;
    // Close in on a far corner of a large place, until the hex it is measured from is off the map.
    const east = placeNamed("East Pilbara");
    const seat = hexCentre(east.q, east.r);
    const far = cornerOf("East Pilbara");
    const point = async () => {
      const at = mapToScreen(await viewOf(page), box, far.x, far.y);
      return { x: box.x + at.x, y: box.y + at.y };
    };
    const offMap = async () => {
      const at = mapToScreen(await viewOf(page), box, seat.x, seat.y);
      return at.x < 0 || at.y < 0 || at.x > box.width || at.y > box.height;
    };
    for (let i = 0; i < 12 && !(await offMap()); i++) {
      const at = await point();
      await page.mouse.move(at.x, at.y);
      const before = await map.getAttribute("data-s");
      await page.mouse.wheel(0, -240);
      await expect(map).not.toHaveAttribute("data-s", before!);
      const moved = await point();
      await page.mouse.move(moved.x, moved.y);
      await page.mouse.down();
      await page.mouse.move(box.x + 60, box.y + box.height - 60, { steps: 4 });
      await page.mouse.up();
      await expect
        .poll(async () => Math.round((await point()).x - box.x))
        .toBe(60);
    }
    expect(await offMap()).toBe(true);
    const before = await viewOf(page);
    const at = await point();
    await page.mouse.click(at.x, at.y);
    await expect(details.getByRole("heading", { level: 2 })).toHaveText(
      "East Pilbara",
    );
    await page.waitForTimeout(400);
    expect(await viewOf(page)).toEqual(before);

    await page.keyboard.press("Escape");
    // In the middle of a zoom step, which must not carry the view off again.
    await page.emulateMedia({ reducedMotion: "no-preference" });
    const zoomIn = page.getByRole("button", { name: "Zoom in" });
    const hobart = page.getByRole("button", { name: /^Hobart/ });
    await zoomIn.evaluate(
      (zoom, row) => {
        (zoom as HTMLElement).click();
        (row as HTMLElement).click();
      },
      await hobart.elementHandle(),
    );
    await expect
      .poll(async () => {
        const at = await onPage(page, "Hobart");
        return (
          at.x > box.x &&
          at.x < box.x + box.width &&
          at.y > box.y &&
          at.y < box.y + box.height
        );
      })
      .toBe(true);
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
        // Until the stylesheet arrives the logo fills the window, and a click on it would leave
        // for the map.
        event.preventDefault();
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
