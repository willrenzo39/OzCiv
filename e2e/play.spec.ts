// The game's page on the built site (GAME-TICKETS.md, G1 row 5, and GAME.md R7), under the host's
// headers: the address, par from the worker, and a page that answers while par is being worked out.
import { expect, test, type Page } from "@playwright/test";

const par = (page: Page) => page.getByTestId("par");

test("seed 22 shows its starting share, and par as 72.0 within 10 seconds", async ({
  page,
}) => {
  await page.goto("/play?seed=22&v=1");
  await expect(par(page)).toHaveText("Par: 72.0", { timeout: 10_000 });
  await expect(page.getByText("Seed 22", { exact: true })).toBeVisible();
  await expect(
    page.getByText("Share served at the start: 46.7%"),
  ).toBeVisible();
  expect(new URL(page.url()).search).toBe("?seed=22&v=1");
});

test("the page answers a click while par is being worked out", async ({
  page,
}) => {
  // From the moment the page says that par is being worked out to the first look that finds it ready,
  // so that a freeze which ends with par on the page counts in full.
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
    await page.mouse.click(5, 200);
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

test("says so when the board cannot be loaded", async ({ page }) => {
  await page.route("**/data/game.v1.json", (route) => route.abort());
  await page.goto("/play?seed=22&v=1");
  await expect(page.getByText("The board could not be loaded.")).toBeVisible();
});

test("keeps the starting share and says so when par cannot be worked out", async ({
  page,
}) => {
  await page.addInitScript(() => {
    window.Worker = class extends EventTarget {
      onerror: ((event: ErrorEvent) => void) | null = null;
      terminate() {}
      postMessage() {
        setTimeout(() => this.onerror?.(new ErrorEvent("error")), 0);
      }
    } as unknown as typeof Worker;
  });
  await page.goto("/play?seed=22&v=1");
  await expect(par(page)).toContainText("Par could not be worked out.");
  await expect(
    page.getByText("Share served at the start: 46.7%"),
  ).toBeVisible();
});
