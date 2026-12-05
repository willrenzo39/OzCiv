// Session 6.1c's acceptance row 3 (PHASES §8, rulings 3 and 5): the sitemap and robots.txt in out/,
// and the sitemap served as XML. Reads out/, so it runs once, on the desktop project.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, test } from "@playwright/test";
import { siteUrl } from "../src/lib/site";
import { data, isPhone } from "./map-helpers";

const OUT = join(process.cwd(), "out");
// The build and the tests run in the same shell, so the address the build wrote is this one.
const SITE = siteUrl(process.env);

test.beforeEach(({}, info) => {
  test.skip(isPhone(info), "reads out/");
});

test("acceptance row 3: the sitemap lists the three pages and every region page", () => {
  const xml = readFileSync(join(OUT, "sitemap.xml"), "utf8");
  const locs = [...xml.matchAll(/<loc>([^<]*)<\/loc>/g)].map((m) => m[1]);
  expect(locs).toHaveLength(343);
  for (const loc of locs) expect(loc.startsWith(`${SITE}/`), loc).toBe(true);
  expect(new Set(locs).size).toBe(343);
  const expected = [
    `${SITE}/`,
    `${SITE}/regions`,
    `${SITE}/about`,
    ...data.regions.regions.map((r) => `${SITE}/r/${r.slug}`),
  ];
  expect([...locs].sort()).toEqual([...expected].sort());
  expect(xml).not.toContain("<lastmod>");
});

test("acceptance row 3: robots.txt allows everything and names the sitemap", () => {
  const txt = readFileSync(join(OUT, "robots.txt"), "utf8");
  expect(txt).toMatch(/^User-Agent: \*$/m);
  expect(txt).toMatch(/^Allow: \/$/m);
  expect(txt).not.toMatch(/^Disallow:/m);
  expect(txt).toContain(`Sitemap: ${SITE}/sitemap.xml`);
});

test("acceptance row 3: /sitemap.xml is served as XML", async ({ request }) => {
  const response = await request.get("/sitemap.xml");
  expect(response.status()).toBe(200);
  expect(response.headers()["content-type"]).toMatch(/^application\/xml(;|$)/);
  expect(response.headers()["x-content-type-options"]).toBe("nosniff");
});
