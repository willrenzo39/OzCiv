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
  type Seen = { clicks: number[]; longestStall: number };
  await page.addInitScript(() => {
    const seen = { clicks: [] as number[], longestStall: 0 };
    (window as unknown as { seen: typeof seen }).seen = seen;
    const working = () =>
      document.querySelector('[data-testid="par"][data-state="working"]');
    addEventListener("click", (event) => {
      if (working()) seen.clicks.push(performance.now() - event.timeStamp);
    });
    let last = 0;
    setInterval(() => {
      const now = performance.now();
      if (!working()) last = 0;
      else {
        if (last) seen.longestStall = Math.max(seen.longestStall, now - last);
        last = now;
      }
    }, 10);
  });
  await page.goto("/play?seed=22&v=1", { waitUntil: "commit" });
  await expect(async () => {
    await page.mouse.click(5, 200);
    expect(await par(page).getAttribute("data-state", { timeout: 1 })).toBe(
      "ready",
    );
  }).toPass({ intervals: [20], timeout: 15_000 });
  const seen = await page.evaluate(
    () => (window as unknown as { seen: Seen }).seen,
  );
  expect(seen.clicks.length).toBeGreaterThan(0);
  expect(Math.max(...seen.clicks)).toBeLessThan(200);
  expect(seen.longestStall).toBeLessThan(200);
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
