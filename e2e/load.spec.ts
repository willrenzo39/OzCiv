// Session 6.1d's acceptance rows 3 to 11, on the built site: the map and the pill are drawn from the
// first stage (rulings 3 to 5), the rest is asked for after the first frame (ruling 6), the first
// stage is preloaded (ruling 7) and a failure at either stage is today's failed page (ruling 8).
// "Held" means the rest's three files are kept back by the test and the test has waited for
// `data-first="true"`; "released" means they are let through. Every row runs on the desktop project
// only, and every row that opens a page sets the window's size.
import {
  expect,
  test,
  type ConsoleMessage,
  type Page,
  type TestInfo,
} from "@playwright/test";
import { firstFile } from "../src/lib/data";
import { data, isPhone, mapRoot, settle } from "./map-helpers";

const SYDNEY = "/r/sydney-inner-city";
const PHONE = { width: 390, height: 844 };
const DESKTOP = { width: 1440, height: 900 };
const FIRST_STAGE = [
  "first",
  "hexes",
  "terrain",
  "map",
  "points",
  "badges",
  "yields",
].map((n) => `/data/${n}.v1.json`);
const REST = ["regions", "national", "sources"].map(
  (n) => `/data/${n}.v1.json`,
);
const REST_PATTERN = /\/data\/(regions|national|sources)\.v1\.json$/;
const FAILED = "The map’s data could not be loaded.";

const desktopOnly = (info: TestInfo) =>
  test.skip(isPhone(info), "a row that sets the window's size");

/** Keeps the rest's three files back until the returned function is called. */
async function holdRest(page: Page): Promise<() => void> {
  let release!: () => void;
  const released = new Promise<void>((r) => (release = r));
  await page.route(REST_PATTERN, async (route) => {
    await released;
    await route.continue().catch(() => {});
  });
  return release;
}

async function waitFirst(page: Page) {
  await expect(mapRoot(page)).toHaveAttribute("data-first", "true", {
    timeout: 15_000,
  });
}

async function waitReady(page: Page) {
  await expect(mapRoot(page)).toHaveAttribute("data-ready", "true", {
    timeout: 15_000,
  });
}

/** Opens `path` with the rest held, once the first frame is on screen. */
async function openHeld(page: Page, path: string) {
  const release = await holdRest(page);
  await page.goto(path);
  await waitFirst(page);
  return release;
}

/** The three canvases' pictures (and any other canvas in the map element), in order. */
const pictures = (page: Page) =>
  mapRoot(page)
    .locator("canvas")
    .evaluateAll((els) => els.map((c) => (c as HTMLCanvasElement).toDataURL()));

/** How many colours a sample of the base canvas holds (stopping at three). */
const baseColours = (page: Page) =>
  mapRoot(page)
    .locator("canvas[role=img]")
    .evaluate((el) => {
      const c = el as HTMLCanvasElement;
      const { data } = c
        .getContext("2d")!
        .getImageData(0, 0, c.width, c.height);
      const seen = new Set<string>();
      for (let i = 0; i < data.length && seen.size < 3; i += 4 * 7)
        seen.add(`${data[i]},${data[i + 1]},${data[i + 2]}`);
      return seen.size;
    });

/** The panel's and the chip row's boxes, as first-second.spec.ts reads them. */
async function panelAndChips(page: Page) {
  await page.evaluate(() =>
    Promise.all(document.getAnimations().map((a) => a.finished)),
  );
  return page.evaluate(() => {
    const edges = (el: Element | null) => {
      if (!el || el.getClientRects().length === 0) return null;
      const r = el.getBoundingClientRect();
      return { top: r.top, right: r.right, bottom: r.bottom, left: r.left };
    };
    return {
      panel: edges(document.querySelector("[data-testid=panel]")),
      chips: edges(document.querySelector("[data-testid=chips]")),
    };
  });
}

async function mapMiddle(page: Page) {
  const box = (await mapRoot(page).boundingBox())!;
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
}

test("acceptance row 3: /data/first.v1.json is the first file", async ({
  request,
}, info) => {
  desktopOnly(info);
  const response = await request.get("/data/first.v1.json");
  expect(response.status()).toBe(200);
  expect(response.headers()["content-type"]).toContain("application/json");
  expect(await response.json()).toStrictEqual(
    JSON.parse(JSON.stringify(firstFile(data.regions))),
  );
});

for (const path of ["/", SYDNEY])
  test(`acceptance row 4: each file once, in two stages (${path})`, async ({
    page,
  }, info) => {
    desktopOnly(info);
    await page.setViewportSize(PHONE);
    // Each fetch the page makes, with the map element's `data-first` at that moment.
    await page.addInitScript(() => {
      const calls: { url: string; first: string | null }[] = [];
      (window as unknown as { __fetches: typeof calls }).__fetches = calls;
      const original = window.fetch;
      window.fetch = function (input: RequestInfo | URL, init?: RequestInit) {
        const url =
          typeof input === "string"
            ? input
            : input instanceof URL
              ? input.href
              : input.url;
        calls.push({
          url: new URL(url, location.href).pathname,
          first:
            document
              .querySelector("[data-testid=map]")
              ?.getAttribute("data-first") ?? null,
        });
        return original.call(this, input, init);
      };
    });
    const asked: string[] = [];
    page.on("request", (r) => {
      const p = new URL(r.url()).pathname;
      if (p.startsWith("/data/")) asked.push(p);
    });
    await page.goto(path);
    await waitReady(page);
    await page.waitForTimeout(1000);
    expect([...asked].sort()).toEqual([...FIRST_STAGE, ...REST].sort());
    const fetches = await page.evaluate(
      () =>
        (
          window as unknown as {
            __fetches: { url: string; first: string | null }[];
          }
        ).__fetches,
    );
    for (const file of REST) {
      const call = fetches.filter((f) => f.url === file);
      expect(call, `${file} is fetched once`).toHaveLength(1);
      expect(call[0].first, `data-first when ${file} is asked for`).toBe(
        "true",
      );
    }
  });

for (const [path, size] of [
  ["/", PHONE],
  ["/", DESKTOP],
  [SYDNEY, PHONE],
] as const)
  test(`acceptance row 5: the map before the rest (${path}, ${size.width} × ${size.height})`, async ({
    page,
  }, info) => {
    desktopOnly(info);
    await page.setViewportSize(size);
    const release = await openHeld(page, path);
    await settle(page);
    const map = mapRoot(page);
    await expect(map).toHaveAttribute("data-first", "true");
    expect(await map.getAttribute("data-ready")).toBeNull();
    expect(await baseColours(page)).toBeGreaterThan(1);
    if (size === PHONE) {
      await expect(page.getByTestId("pill")).toBeVisible();
      await expect(page.getByTestId("pill-note")).not.toHaveText(/^\s*$/);
    }
    release();
  });

test("acceptance row 6: nothing answers yet", async ({ page }, info) => {
  desktopOnly(info);
  await page.setViewportSize(DESKTOP);
  const release = await openHeld(page, "/");
  await settle(page);
  const map = mapRoot(page);
  const before = {
    url: page.url(),
    layer: await map.getAttribute("data-layer"),
    pictures: await pictures(page),
  };
  expect(before.pictures).toHaveLength(3);
  const middle = await mapMiddle(page);
  await page.mouse.click(middle.x, middle.y);
  await page.mouse.wheel(0, -360);
  await page.keyboard.press("ArrowRight");
  await page.locator('nav[aria-label="Layers"] [role=radio]').nth(1).click();
  await page.waitForTimeout(800);
  expect(page.url()).toBe(before.url);
  expect(await map.getAttribute("data-layer")).toBe(before.layer);
  expect(await pictures(page)).toEqual(before.pictures);
  await expect(page.getByTestId("panel")).toHaveCount(0);
  expect(await map.getAttribute("data-ready")).toBeNull();
  release();
});

test("acceptance row 7: a region page is as built", async ({ page }, info) => {
  desktopOnly(info);
  await page.setViewportSize(PHONE);
  const release = await openHeld(page, SYDNEY);
  await settle(page);
  const held = await panelAndChips(page);
  expect(held.panel, "the panel is shown held").not.toBeNull();
  expect(held.chips, "the chip row is shown held").not.toBeNull();
  release();
  await waitReady(page);
  await page.waitForTimeout(1000);
  const after = await panelAndChips(page);
  for (const name of ["panel", "chips"] as const)
    for (const edge of ["top", "right", "bottom", "left"] as const)
      expect(
        Math.abs(after[name]![edge] - held[name]![edge]),
        `${name}'s ${edge}`,
      ).toBeLessThanOrEqual(0.5);
});

for (const [path, size] of [
  ["/", PHONE],
  ["/", DESKTOP],
  [SYDNEY, PHONE],
] as const)
  test(`acceptance row 8: no picture changes when the rest arrives (${path}, ${size.width} × ${size.height})`, async ({
    page,
  }, info) => {
    desktopOnly(info);
    await page.setViewportSize(size);
    const release = await openHeld(page, path);
    await settle(page);
    const held = await pictures(page);
    expect(held).toHaveLength(3);
    release();
    await waitReady(page);
    await page.waitForTimeout(1000);
    expect(await pictures(page)).toEqual(held);
    if (path === "/" && size === DESKTOP) {
      const middle = await mapMiddle(page);
      await page.mouse.click(middle.x, middle.y);
      await expect(page.getByTestId("panel")).toBeVisible();
    }
  });

test("acceptance row 9: the pill's note, pressed early", async ({
  page,
}, info) => {
  desktopOnly(info);
  await page.setViewportSize(PHONE);
  const release = await openHeld(page, "/");
  await page.getByTestId("pill-note").click();
  // Long enough for the drawer's code to come; the drawer still waits for the rest.
  await page.waitForTimeout(1000);
  await expect(page.getByTestId("receipts")).toHaveCount(0);
  release();
  await waitReady(page);
  const drawer = page.getByTestId("receipts");
  await expect(drawer).toBeVisible();
  await expect(drawer).toHaveAttribute("data-tab", "bends");
});

/** The preload links with `as="fetch"` in a page's head: in the HTML as served, and in the page. */
async function fetchPreloads(page: Page, path: string) {
  const html = await (await page.request.get(path)).text();
  const head = html.slice(0, html.indexOf("</head>"));
  const served = [...head.matchAll(/<link\b[^>]*>/g)]
    .map((m) => m[0])
    .filter((tag) => /\brel="preload"/.test(tag) && /\bas="fetch"/.test(tag))
    .map((tag) => /\bhref="([^"]+)"/.exec(tag)?.[1] ?? "");
  const live = await page.evaluate(() =>
    [
      ...document.head.querySelectorAll<HTMLLinkElement>(
        'link[rel="preload"][as="fetch"]',
      ),
    ].map((l) => ({
      href: new URL(l.href).pathname,
      crossOrigin: l.crossOrigin,
    })),
  );
  return { served, live };
}

for (const path of ["/", SYDNEY])
  test(`acceptance row 10: the seven preloads (${path})`, async ({
    page,
  }, info) => {
    desktopOnly(info);
    await page.setViewportSize(PHONE);
    const messages: ConsoleMessage[] = [];
    page.on("console", (m) => {
      if (m.type() === "warning" || m.type() === "error") messages.push(m);
    });
    await page.goto(path, { waitUntil: "load" });
    await page.waitForTimeout(4000);
    const { served, live } = await fetchPreloads(page, path);
    expect([...served].sort()).toEqual([...FIRST_STAGE].sort());
    expect(live.map((l) => l.href).sort()).toEqual([...FIRST_STAGE].sort());
    for (const l of live)
      expect(l.crossOrigin, `${l.href}'s crossOrigin`).toBe("anonymous");
    expect(
      messages.map((m) => `${m.type()}: ${m.text()}`),
      "the console",
    ).toEqual([]);
  });

for (const path of ["/regions", "/about"])
  test(`acceptance row 10: no preload of the site files on ${path}`, async ({
    page,
  }, info) => {
    desktopOnly(info);
    await page.setViewportSize(PHONE);
    await page.goto(path);
    const { served, live } = await fetchPreloads(page, path);
    expect(served).toEqual([]);
    expect(live).toEqual([]);
  });

/** Console errors whose text holds the DataError's own words for `file`. */
function dataErrors(page: Page, file: string) {
  const found: string[] = [];
  page.on("console", (m) => {
    if (
      m.type() === "error" &&
      m.text().includes(`${file}: could not be fetched`)
    )
      found.push(m.text());
  });
  return found;
}

test("acceptance row 11: hexes.v1.json fails", async ({ page }, info) => {
  desktopOnly(info);
  await page.setViewportSize(PHONE);
  const errors = dataErrors(page, "hexes.v1.json");
  await page.route(/\/data\/hexes\.v1\.json$/, (route) => route.abort());
  await page.goto("/");
  await expect(mapRoot(page)).toContainText(FAILED);
  await expect(mapRoot(page).locator("canvas")).toHaveCount(0);
  await expect(page.getByTestId("pill")).toHaveCount(0);
  await expect.poll(() => errors.length).toBeGreaterThan(0);
});

test("acceptance row 11: national.v1.json fails after the first frame", async ({
  page,
}, info) => {
  desktopOnly(info);
  await page.setViewportSize(PHONE);
  const errors = dataErrors(page, "national.v1.json");
  let fail!: () => void;
  const failing = new Promise<void>((r) => (fail = r));
  await page.route(/\/data\/national\.v1\.json$/, async (route) => {
    await failing;
    await route.abort().catch(() => {});
  });
  await page.goto("/");
  await waitFirst(page);
  await expect(page.getByTestId("pill")).toBeVisible();
  fail();
  await expect(mapRoot(page)).toContainText(FAILED);
  await expect(mapRoot(page).locator("canvas")).toHaveCount(0);
  await expect(page.getByTestId("pill")).toHaveCount(0);
  expect(await mapRoot(page).getAttribute("data-ready")).toBeNull();
  await expect.poll(() => errors.length).toBeGreaterThan(0);
});

// Review (6.1d): a sheet height chosen before the rest is in reaches the map once it wakes. On a
// region page on a phone the pill's strip puts the sheet at the peek; pressed while held, the map's
// bands end where the same press after the load leaves them.
test("review: the strip pressed early still moves the map's bands", async ({
  page,
}, info) => {
  desktopOnly(info);
  await page.setViewportSize(PHONE);
  const release = await openHeld(page, SYDNEY);
  await page.getByRole("button", { name: "Legend", exact: true }).click();
  await settle(page);
  release();
  await waitReady(page);
  await settle(page);
  const early = await mapRoot(page).getAttribute("data-bands");

  await page.goto(SYDNEY);
  await waitReady(page);
  const half = await mapRoot(page).getAttribute("data-bands");
  await page.getByRole("button", { name: "Legend", exact: true }).click();
  await settle(page);
  const late = await mapRoot(page).getAttribute("data-bands");
  expect(late, "the press after the load moves the bands").not.toBe(half);
  expect(early).toBe(late);
});
