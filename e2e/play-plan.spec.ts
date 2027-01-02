// The plan on the game's page (GAME-TICKETS.md, G3), on the built site. Whole games go in through the
// page's own controls. What each figure should be is played out by the engine, which results.test.ts
// holds to the simulation's results file; the shares and scores are that file's own.
import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { SUPPLIES } from "../src/game/board";
import { Game, type Action } from "../src/game/engine";
import { lookAt, openGame } from "../src/game/look";
import { endTurnWith, lookAtPlan, marksOf } from "../src/game/plan";
import { parseHex } from "../src/lib/colour";
import { MAP, UI } from "../src/lib/tokens";
import { expectColour, pixelAt } from "./map-helpers";
import {
  average,
  board,
  endTurnButton,
  onPage,
  open,
  percent,
  resultsOf,
  WINDOW,
  type Row,
} from "./play-helpers";

const renzos = JSON.parse(
  readFileSync("src/game/testdata/seed-22-game.json", "utf8"),
) as { purchases: Row[]; shares: number[] };
const index = (code: string) => board.places.findIndex((p) => p.code === code);
const nameOf = (place: number) => board.places[place].name;
const actionOf = ([, kind, a, b]: Row): Action =>
  kind === "route"
    ? { kind, from: index(a), to: index(b) }
    : {
        kind,
        place: index(a),
        supply: SUPPLIES.findIndex((s) => s === b) as 0 | 1 | 2,
      };
const planOf = (rows: Row[], turn: number) =>
  rows.filter((r) => r[0] === turn).map(actionOf);

/** Puts actions into the plan through the left column, in one go in the page. */
const enter = (page: Page, actions: Action[]) =>
  page.evaluate(
    async (wanted) => {
      const settled = () =>
        new Promise((r) => setTimeout(() => requestAnimationFrame(r), 0));
      const find = async (
        what: string,
        from: () => Element | null | undefined,
      ) => {
        for (let i = 0; i < 100; i++) {
          const found = from();
          if (found) return found as HTMLElement;
          await settled();
        }
        throw new Error(`not on the page: ${what}`);
      };
      const one = (selector: string) => document.querySelector(selector);
      const button = (within: string, text: string) =>
        [...document.querySelectorAll(`${within} button`)].find(
          (b) => b.textContent === text,
        );
      for (const { place, other, supply } of wanted) {
        if (one('[data-testid="details"]'))
          (
            await find("back", () => one('[data-testid="details"] button'))
          ).click();
        (await find("the place", () => one(`[data-place="${place}"]`))).click();
        if (other === null) {
          const row = await find("the supply", () =>
            one(`[data-supply="${supply}"]`),
          );
          row.parentElement!.querySelector("button")!.click();
        } else {
          const search = (await find("the search", () =>
            one('[data-testid="details"] input'),
          )) as HTMLInputElement;
          Object.getOwnPropertyDescriptor(
            HTMLInputElement.prototype,
            "value",
          )!.set!.call(search, other);
          search.dispatchEvent(new Event("input", { bubbles: true }));
          (
            await find(other, () => button('[data-testid="details"] li', other))
          ).click();
          (
            await find("Add to plan", () =>
              button('[data-testid="route"]', "Add to plan"),
            )
          ).click();
        }
        await settled();
      }
    },
    actions.map((a) =>
      a.kind === "route"
        ? { place: a.from, other: nameOf(a.to), supply: null }
        : { place: a.place, other: null, supply: SUPPLIES[a.supply] },
    ),
  );

const planLines = (page: Page) =>
  page.getByTestId("plan").getByRole("listitem");
const effectNow = (page: Page) => page.getByTestId("effect-now");
const effectNext = (page: Page) => page.getByTestId("effect-next");

/** "62.1% to 68.9%, up 6.8", or the one share when the plan is empty. */
function effectText(before: number, after: number, empty: boolean) {
  const [from, to] = [before.toFixed(1), after.toFixed(1)];
  const change = Number((Number(to) - Number(from)).toFixed(1));
  if (empty) return `${from}%`;
  return `${from}% to ${to}%, ${
    change === 0
      ? "no change"
      : `${change > 0 ? "up" : "down"} ${Math.abs(change).toFixed(1)}`
  }`;
}

test.describe("the plan", () => {
  test.skip(({ isMobile }) => isMobile, "the game needs 1,280 px");
  test.use({ viewport: WINDOW });

  const games = [
    { name: "Renzo's seed 22 game", seed: 22, ...renzos, score: "74.9" },
    ...[22, 5001].map((seed) => {
      const { parPurchases, parShares } = resultsOf(seed);
      return {
        name: `par's purchases on seed ${seed}`,
        seed,
        purchases: parPurchases,
        shares: parShares,
        score: average(parShares, 20),
      };
    }),
  ];
  for (const { name, seed, purchases, shares, score } of games)
    test(`${name}, entered through the page, end on ${score}, and both shares shown each turn are what then happens`, async ({
      page,
    }) => {
      test.setTimeout(90_000);
      await open(page, seed);
      const map = page.getByTestId("board");
      const game = openGame(board, seed);
      /** The shares when what was bought up to the end of `turn` is all there is. */
      const sharesUpTo = (turn: number) =>
        new Game(board, seed).play((played) => {
          if (played.turn <= turn)
            for (const a of planOf(purchases, played.turn)) played.buy(a);
        }).shares;
      let idle = sharesUpTo(0);
      for (let turn = 1; turn <= 20; turn++) {
        const plan = planOf(purchases, turn);
        const empty = plan.length === 0;
        await enter(page, plan);
        await expect(planLines(page)).toHaveCount(plan.length);
        const bought = sharesUpTo(turn);
        await expect(effectNow(page)).toHaveText(
          effectText(idle[turn - 1], bought[turn - 1], empty),
        );
        if (turn === 20) await expect(effectNext(page)).toHaveCount(0);
        else
          await expect(effectNext(page)).toHaveText(
            effectText(idle[turn], bought[turn], empty),
          );

        // The page shows the lists and marks that plan.ts works out; plan.test.ts checks those.
        const look = lookAtPlan(game, plan);
        for (const [id, effect] of [
          ["now", look.now],
          ["next", look.next],
        ] as const)
          for (const which of ["losses", "gains"] as const) {
            const list = page.getByTestId(`${which}-${id}`);
            if (empty || !effect) await expect(list).toHaveCount(0);
            else
              await expect(list.getByRole("listitem")).toHaveText(
                effect[which].map(
                  (c) =>
                    `${nameOf(c.place)}${percent(c.before)} to ${percent(c.after)}`,
                ),
              );
          }
        const marks = marksOf(look);
        const codes = (places: readonly number[]) =>
          places.map((i) => board.places[i].code).join(" ");
        await expect(map).toHaveAttribute("data-down", codes(marks.down));
        await expect(map).toHaveAttribute("data-up", codes(marks.up));
        await expect(map).toHaveAttribute("data-steps", codes(marks.steps));

        await endTurnButton(page).click();
        await expect(page.getByTestId("last-share")).toContainText(
          `Turn ${turn}: ${shares[turn - 1].toFixed(1)}%`,
        );
        endTurnWith(game, plan);
        idle = bought;
      }
      await expect(page.getByTestId("result")).toContainText(
        `Your score${score}`,
      );
    });

  test("on turn 7 of the seed 22 game one route alone lowers the share, and the pair raises it by 6.8; priced on the map", async ({
    page,
  }) => {
    await open(page);
    for (let turn = 1; turn < 7; turn++) {
      await enter(page, planOf(renzos.purchases, turn));
      await endTurnButton(page).click();
    }
    await expect(page.getByTestId("turn")).toHaveText("Turn 7 of 20");
    const map = page.getByTestId("board");
    const box = (await map.boundingBox())!;
    const details = page.getByTestId("details");
    const route = page.getByTestId("route");
    const click = async (name: string) => {
      const at = await onPage(page, name);
      await page.mouse.click(at.x, at.y);
    };
    const pair = async (from: string, to: string) => {
      // The sea puts the last place away.
      await page.mouse.click(box.x + 6, box.y + 6);
      await click(from);
      await expect(details.getByRole("heading", { level: 2 })).toHaveText(from);
      await click(to);
      await expect(route).toContainText(`Route to ${to}. It costs`);
    };

    await pair("Clarence Valley", "Inverell - Tenterfield");
    await page.keyboard.press("Enter");
    await expect(route).toContainText("is in the plan");
    await expect(effectNow(page)).toContainText("no change");
    await expect(effectNext(page)).toHaveText(
      // By R9 the change is that of the two shares shown; unrounded it is 0.5.
      "67.1% to 66.5%, down 0.6",
    );
    await expect(page.getByTestId("losses-next")).toContainText("Who loses");
    await pair("Bundaberg", "Maryborough");
    await route.getByRole("button", { name: "Add to plan" }).click();
    await expect(planLines(page)).toHaveCount(2);
    await expect(effectNext(page)).toContainText("up 6.8");
    await planLines(page)
      .filter({ hasText: "Clarence Valley" })
      .getByRole("button")
      .click();
    await expect(effectNext(page)).toContainText("up 3.0");
  });

  test("a plan cannot pass the money in hand, and anything can be taken out", async ({
    page,
  }) => {
    await open(page);
    const supply = (id: string) =>
      page.locator("div", { has: page.locator(`> [data-supply="${id}"]`) });
    const add = (id: string) => supply(id).getByRole("button");
    const total = page.getByTestId("total");
    await page.getByRole("button", { name: /^Sydney/ }).click();
    // 42 in hand on turn 1. Steps cost more each time, so some amount is always too much.
    const game = openGame(board, 22);
    expect(lookAtPlan(game, []).left).toBe(42);
    const sydney = board.places.findIndex((p) => p.name === "Sydney");
    let left = 42;
    /** The game yield each step in the plan starts from with nothing else planned. */
    const added: { supply: string; from: number }[] = [];
    for (const [k, id] of SUPPLIES.entries())
      for (
        let level = game.level(sydney, k as 0 | 1 | 2);
        level < 10;
        level++
      ) {
        const cost = level + 1;
        // By force: it stays focusable when it can do nothing, and a click must do nothing.
        await add(id).click({ force: true });
        if (cost > left) {
          await expect(add(id)).toHaveAttribute("aria-disabled", "true");
          break;
        }
        left -= cost;
        added.push({ supply: id, from: game.level(sydney, k as 0 | 1 | 2) });
        await expect(total).toHaveText(
          `Total ${42 - left} of 42, which leaves ${left}.`,
        );
      }
    expect(left).toBeLessThan(10);
    await expect(planLines(page)).toHaveCount(added.length);
    // A long route is priced, and not taken.
    await page.getByLabel("Search for a place to join to").fill("perth");
    await page.keyboard.press("Enter");
    const route = page.getByTestId("route");
    await expect(route).toContainText(`The plan leaves ${left}.`);
    await route
      .getByRole("button", { name: "Add to plan" })
      .click({ force: true });
    await expect(planLines(page)).toHaveCount(added.length);
    // The first line, until none is left. What stays is priced afresh, and the rest of the 42 is back.
    while (added.length > 0) {
      await planLines(page).first().getByRole("button").click();
      added.shift();
      await expect(planLines(page)).toHaveCount(added.length);
      if (added.length === 0) break;
      const costs = added.map(
        ({ supply, from }, at) =>
          from +
          1 +
          added.slice(0, at).filter((s) => s.supply === supply).length,
      );
      const sum = costs.reduce((a, b) => a + b, 0);
      await expect(total).toHaveText(
        `Total ${sum} of 42, which leaves ${42 - sum}.`,
      );
    }
    await expect(page.getByTestId("plan")).toContainText("Nothing is in it.");
  });

  test("a route to a struck place can be bought, and carries nothing until the disruption ends", async ({
    page,
  }) => {
    await open(page);
    await endTurnButton(page).click();
    const map = page.getByTestId("board");
    const game = openGame(board, 22);
    endTurnWith(game, []);
    // The struck place and the unjoined neighbour that gain the most once it carries.
    const struck = game.disruptions[1];
    const [best] = struck
      .flatMap((from) =>
        board.places.flatMap((_, to): Action[] => {
          const action: Action = { kind: "route", from, to };
          const joined = game
            .routes()
            .some((r) => r.includes(from) && r.includes(to));
          return from === to || joined || game.cost(action) > 20
            ? []
            : [action];
        }),
      )
      .map((action) => {
        const [without, withIt] = [game.copy(), game.copy()];
        endTurnWith(withIt, [action]);
        endTurnWith(without, []);
        for (const g of [withIt, without]) endTurnWith(g, []);
        return { action, gain: withIt.share() - without.share() };
      })
      .sort((a, b) => b.gain - a.gain);
    expect(best.gain).toBeGreaterThan(0.1);
    await enter(page, [best.action]);
    await expect(page.getByTestId("route")).toContainText(
      "It carries nothing until the disruption ends.",
    );
    await expect(effectNow(page)).toContainText("no change");
    await expect(effectNext(page)).toContainText("no change");
    await endTurnButton(page).click();
    await expect(page.getByTestId("route")).toContainText("It is built.");
    // Turn 3 has strikes of its own, so the route is one more than those alone put out of use.
    const without = game.copy();
    endTurnWith(without, []);
    endTurnWith(game, [best.action]);
    const outOfUse = (g: Game) =>
      lookAt(g).routes.filter((r) => !r.inUse).length;
    expect(outOfUse(game)).toBe(outOfUse(without) + 1);
    await expect(map).toHaveAttribute("data-out-of-use", `${outOfUse(game)}`);
    const before = game.share();
    await expect(effectNow(page)).toHaveText(`${before.toFixed(1)}%`);
    await endTurnButton(page).click();
    endTurnWith(game, []);
    await expect(effectNow(page)).toHaveText(`${game.share().toFixed(1)}%`);
  });

  test("a double click adds a route, takes one thing out and ends one turn, as one click does", async ({
    page,
  }) => {
    await open(page);
    const details = page.getByTestId("details");
    await page.getByRole("button", { name: /^Clarence Valley/ }).click();
    for (const supply of [/Food/, /Science/])
      await details.getByRole("button", { name: supply }).click();
    // With this name the words above the button take as many lines after as before, so it stays put.
    await page.getByLabel("Search for a place to join to").fill("tamworth");
    await page.keyboard.press("Enter");
    const route = page.getByTestId("route");
    await route.getByRole("button", { name: "Add to plan" }).dblclick();
    await expect(route).toContainText("is in the plan");
    await expect(planLines(page)).toHaveCount(3);
    await route.getByRole("button", { name: "Take out of the plan" }).click();
    await expect(planLines(page)).toHaveCount(2);
    await route.getByRole("button", { name: "Add to plan" }).click();
    await expect(planLines(page)).toHaveCount(3);
    await planLines(page).first().getByRole("button").dblclick();
    await expect(planLines(page)).toHaveCount(2);
    await endTurnButton(page).dblclick();
    await expect(page.getByTestId("turn")).toHaveText("Turn 2 of 20");
  });

  test("after turn 20 nothing more can be planned, and the result and the map stay", async ({
    page,
  }) => {
    await open(page, 101);
    for (let turn = 1; turn <= 20; turn++) await endTurnButton(page).click();
    const result = page.getByTestId("result");
    await expect(result).toBeVisible();
    // Nothing was bought, so there is money for either.
    await page.getByRole("button", { name: /^Sydney/ }).click();
    const details = page.getByTestId("details");
    const step = details.getByRole("button", { name: /^Add to plan: Food/ });
    await expect(step).toHaveAttribute("aria-disabled", "true");
    await step.click({ force: true });
    await page.getByLabel("Search for a place to join to").fill("alice");
    await page.keyboard.press("Enter");
    const add = page.getByTestId("route").getByRole("button").first();
    await expect(add).toHaveAttribute("aria-disabled", "true");
    await add.click({ force: true });
    await expect(result).toBeVisible();
    const map = page.getByTestId("board");
    await expect(map).toHaveAttribute("data-steps", "");
    await expect(map).toHaveAttribute("data-planned", "");
  });

  test("in the lowest window the plan and its effect come into view as they change, a turn opens with its report, and End turn stays", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 720 });
    await open(page);
    for (let turn = 1; turn < 7; turn++) {
      await enter(page, planOf(renzos.purchases, turn));
      await endTurnButton(page).click();
    }
    const report = page.getByTestId("report").getByRole("heading").first();
    await expect(report).toHaveText("Turn 7");
    await expect(report).toBeInViewport();
    await enter(page, planOf(renzos.purchases, 7));
    await expect(planLines(page)).toHaveCount(2);
    for (const shown of [
      planLines(page).first(),
      effectNow(page),
      effectNext(page),
      page.getByTestId("gains-next").getByRole("listitem").first(),
      endTurnButton(page),
    ])
      await expect(shown).toBeInViewport({ ratio: 1 });
    await endTurnButton(page).click();
    await expect(report).toHaveText("Turn 8");
    await expect(report).toBeInViewport();
  });

  test("a planned route is a hollow line that turns solid", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await open(page);
    const game = openGame(board, 22);
    const at = board.places.findIndex((p) => p.name === "Alice Springs");
    const [to] = [...board.places.keys()]
      .map((i) => ({ i, cost: game.cost({ kind: "route", from: at, to: i }) }))
      .filter(
        ({ i, cost }) =>
          cost >= 8 &&
          cost <= 42 &&
          !game.routes().some((r) => r.includes(at) && r.includes(i)),
      )
      .sort((a, b) => a.cost - b.cost);
    await enter(page, [{ kind: "route", from: at, to: to.i }]);
    await expect(page.getByTestId("board")).toHaveAttribute(
      "data-planned",
      `${board.places[at].code}-${board.places[to.i].code}`,
    );
    // Nothing picked, so that no name lies over the line.
    await page.getByTestId("details").getByRole("button").first().click();
    const [from, end] = [nameOf(at), nameOf(to.i)];
    const [a, b] = [await onPage(page, from), await onPage(page, end)];
    const middle = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
    const long = Math.hypot(b.x - a.x, b.y - a.y);
    const side = {
      x: (-(b.y - a.y) / long) * 1.7,
      y: ((b.x - a.x) / long) * 1.7,
    };
    const middleIs = (colour: string) =>
      expect
        .poll(async () => {
          const seen = await pixelAt(page, middle.x, middle.y);
          const want = parseHex(colour);
          return Math.max(...want.map((c, i) => Math.abs(c - seen[i])));
        })
        .toBeLessThan(60);
    await middleIs(MAP.select);
    expectColour(
      await pixelAt(page, middle.x + side.x, middle.y + side.y),
      parseHex(UI.ink),
      70,
    );
    await endTurnButton(page).click();
    await middleIs(UI.ink);
  });

  test("the map draws a dark arrow down on a place that loses and a pale one up on a place that gains", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await open(page);
    const game = openGame(board, 22);
    const clear = { up: 0, down: 0 };
    for (let turn = 1; turn <= 20 && !(clear.up && clear.down); turn++) {
      const plan = planOf(renzos.purchases, turn);
      const marks = marksOf(lookAtPlan(game, plan));
      await enter(page, plan);
      const warnedIn = game.disruptions;
      const marked = [
        ...(warnedIn[turn] ?? []),
        ...(warnedIn[turn - 1] ?? []),
        ...(warnedIn[turn - 2] ?? []),
        ...marks.steps,
      ];
      const all = [...new Set([...marked, ...marks.down, ...marks.up])];
      const spots = new Map<number, { x: number; y: number }>();
      for (const i of all) spots.set(i, await onPage(page, nameOf(i)));
      for (const way of ["down", "up"] as const)
        for (const i of marks[way]) {
          const { x, y } = spots.get(i)!;
          // Alone at its place, and with no other mark touching it.
          const near = [...spots.values()].filter(
            (o) => Math.hypot(o.x - x, o.y - y) < 32,
          );
          if (marked.includes(i) || near.length > 1) continue;
          clear[way]++;
          const colour = parseHex(way === "up" ? MAP.select : UI.ink);
          const tip = way === "up" ? -1 : 1;
          // In the head, beside the middle, and in the stem, where a warned triangle has its mark.
          expectColour(await pixelAt(page, x + 3, y + 3 * tip), colour, 12);
          expectColour(await pixelAt(page, x, y - 5 * tip), colour, 12);
        }
      await endTurnButton(page).click();
      endTurnWith(game, plan);
    }
    expect(Math.min(clear.up, clear.down)).toBeGreaterThan(0);
  });

  test("a turn can be planned, changed and ended by keyboard alone", async ({
    page,
  }) => {
    await open(page);
    const focused = page.locator(":focus");
    const tabTo = async (name: string) => {
      for (let i = 0; i < 40; i++) {
        const label = await focused.evaluate(
          (e) => e.getAttribute("aria-label") ?? e.textContent,
        );
        if (label === name) return;
        await page.keyboard.press("Tab");
      }
      throw new Error(`no stop called ${name}`);
    };
    await page.getByLabel("Search places").focus();
    await page.keyboard.type("bundaberg");
    await page.keyboard.press("Enter");
    await tabTo("Search for a place to join to");
    await page.keyboard.type("maryb");
    await page.keyboard.press("Enter");
    await expect(focused).toHaveText("Add to plan");
    await expect(focused).toHaveAccessibleDescription(
      /^Route to Maryborough\. It costs \d+\.$/,
    );
    await page.keyboard.press("Enter");
    await expect(focused).toHaveText("Take out of the plan");
    await tabTo("Add to plan: Science by 1");
    await expect(focused).toHaveAccessibleDescription(/Raising it by 1 costs/);
    await page.keyboard.press("Enter");
    await page.keyboard.press("Enter");
    await expect(planLines(page)).toHaveCount(3);
    await tabTo("Take out Route: Bundaberg to Maryborough");
    await page.keyboard.press("Enter");
    await expect(planLines(page)).toHaveCount(2);
    await expect(focused).toHaveText("The plan");
    await tabTo("End turn");
    await page.keyboard.press("Enter");
    await expect(page.getByTestId("turn")).toHaveText("Turn 2 of 20");
    await expect(planLines(page)).toHaveCount(0);
    // Escape puts the second place away, then the first.
    await page.getByTestId("route").getByRole("button").first().focus();
    await page.keyboard.press("Escape");
    await expect(focused).toHaveAttribute(
      "aria-label",
      "Search for a place to join to",
    );
    await page.keyboard.press("Escape");
    await expect(page.getByTestId("details")).toHaveCount(0);
  });
});
