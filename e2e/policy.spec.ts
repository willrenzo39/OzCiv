// Session 6.1c's acceptance rows 4 and 5 (PHASES §8, rulings 1 to 3): nothing leaves the site, and
// the Content Security Policy refuses nothing the site needs. Each journey sets the window's size,
// so it runs on the desktop project only (shared ruling 13).
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, test, type Page } from "@playwright/test";
import { isPhone, mapRoot, settle } from "./map-helpers";

type Rule = { source: string; headers: { key: string; value: string }[] };

// The value is pinned in vercel.json by row 1; here it is what the server must send.
const POLICY = (
  JSON.parse(readFileSync(join(process.cwd(), "vercel.json"), "utf8")) as {
    headers: Rule[];
  }
).headers
  .find((r) => r.source === "/(.*)")
  ?.headers.find((h) => h.key === "Content-Security-Policy")?.value;
if (!POLICY) throw new Error("vercel.json has no Content-Security-Policy");

const SIZES = [
  { name: "1440x900", width: 1440, height: 900 },
  { name: "390x844", width: 390, height: 844 },
] as const;

const PAGES = [
  { path: "/", map: true },
  { path: "/?r=11703", map: true },
  { path: "/?r=11703&vs=20604", map: true },
  { path: "/r/sydney-inner-city", map: true },
  { path: "/regions", map: false },
  { path: "/about", map: false },
  { path: "/play?seed=22&v=1", map: false },
] as const;

/** Every request the page makes, and every console message or page error that names the policy. */
function watch(page: Page) {
  const requests: string[] = [];
  const refusals: string[] = [];
  page.on("request", (r) => requests.push(r.url()));
  page.on("console", (m) => {
    if (/Content[- ]Security[- ]Policy/i.test(m.text()))
      refusals.push(m.text());
  });
  page.on("pageerror", (e) => {
    if (/Content[- ]Security[- ]Policy/i.test(e.message))
      refusals.push(e.message);
  });
  return { requests, refusals };
}

/** Until the map has drawn (on a map page) and no request has been in flight for 500 ms. */
async function settled(page: Page, map: boolean) {
  if (map)
    await expect(mapRoot(page)).toHaveAttribute("data-ready", "true", {
      timeout: 15_000,
    });
  await page.waitForLoadState("networkidle");
  await settle(page);
}

function foreign(urls: string[], origin: string) {
  return urls.filter((u) => new URL(u).origin !== origin);
}

for (const size of SIZES) {
  test.describe(`at ${size.name}`, () => {
    test.beforeEach(async ({ page }, info) => {
      test.skip(isPhone(info), "a row that sets the window's size");
      await page.setViewportSize({ width: size.width, height: size.height });
    });

    test("acceptance rows 4 and 5: each page asks only its own origin, under the policy", async ({
      page,
      baseURL,
    }) => {
      const origin = new URL(baseURL ?? "").origin;
      const { requests, refusals } = watch(page);
      for (const { path, map } of PAGES) {
        const response = await page.goto(path);
        expect(response, path).not.toBeNull();
        expect(
          response?.headers()["content-security-policy"],
          `${path}: the page's own response carries the policy`,
        ).toBe(POLICY);
        await settled(page, map);
      }
      expect(requests.length).toBeGreaterThan(0);
      expect(foreign(requests, origin)).toEqual([]);
      expect(refusals).toEqual([]);
    });

    test("acceptance rows 4 and 5: Data & Sources opened on /?r=11703 asks only its own origin", async ({
      page,
      baseURL,
    }) => {
      const origin = new URL(baseURL ?? "").origin;
      const { requests, refusals } = watch(page);
      const response = await page.goto("/?r=11703");
      expect(response?.headers()["content-security-policy"]).toBe(POLICY);
      await settled(page, true);
      if (size.name === "1440x900") {
        await page
          .getByRole("navigation", { name: "Layers" })
          .getByRole("button", { name: "Data & Sources", exact: true })
          .click();
      } else {
        await page.getByRole("button", { name: "Menu", exact: true }).click();
        await page
          .getByTestId("menu")
          .getByRole("button", { name: "Data & Sources", exact: true })
          .click();
      }
      await expect(page.getByTestId("receipts")).toBeVisible();
      await page.waitForLoadState("networkidle");
      await settle(page);
      expect(foreign(requests, origin)).toEqual([]);
      expect(refusals).toEqual([]);
    });
  });
}
