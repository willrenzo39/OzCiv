// Session 4.2d's acceptance rows 1 to 5, on the built site, on the desktop project. Row 6 is the
// perf run (`npm run perf`). Rows 1 and 5 read a pixel and so add `names=0`.
import { expect, test, type Page } from "@playwright/test";
import { hexFill } from "../src/lib/fills";
import {
  HAZARDS,
  LAYERS,
  type HazardChoice,
  type LayerChoice,
  type LayerId,
} from "../src/lib/layers";
import {
  data,
  expectColour,
  mapRoot,
  openMap,
  pixelAt,
  viewport,
} from "./map-helpers";
import { readPng } from "./png";

const AT = "?v=16.00,76.21,30.00&names=0";
const HEX = 2469;

// The phone project is the only mobile one.
test.skip(({ isMobile }) => isMobile, "4.2d's rows run on the desktop project");

const rail = (page: Page) => page.getByRole("radiogroup", { name: "Layers" });
const legend = (page: Page) => page.getByRole("region", { name: "Legend" });

async function chooseLayer(page: Page, layer: LayerId) {
  const name = LAYERS.find((l) => l.id === layer)!.name;
  await rail(page).getByRole("radio", { name, exact: true }).click();
}

async function chooseHazard(page: Page, hz: HazardChoice) {
  const name = HAZARDS.find((h) => h.id === hz)!.name;
  await legend(page).getByRole("button", { name, exact: true }).click();
}

/** The middle of the map element, once any cross-fade has finished. */
async function expectMiddle(page: Page, rgb: [number, number, number]) {
  const vp = await viewport(page);
  await expect(async () =>
    expectColour(
      await pixelAt(page, vp.x + vp.width / 2, vp.y + vp.height / 2),
      rgb,
    ),
  ).toPass({ timeout: 3000 });
}

function expected(choice: Partial<LayerChoice>): [number, number, number] {
  const c = hexFill(
    data,
    { layer: "terrain", hz: "cyclones", badge: null, ...choice },
    HEX,
  );
  return [Math.round(c[0]), Math.round(c[1]), Math.round(c[2])];
}

test.describe("acceptance row 1: every layer", () => {
  test("each of the nine layers, chosen in the rail, sets data-layer, the URL and the fill of hex 2469", async ({
    page,
  }) => {
    const map = await openMap(page, AT);
    // Away from the default first, so that choosing Terrain is a change.
    await chooseLayer(page, "gold");
    for (const layer of LAYERS.map((l) => l.id)) {
      await chooseLayer(page, layer);
      await expect(map).toHaveAttribute("data-layer", layer);
      await expect(
        rail(page).getByRole("radio", {
          name: LAYERS.find((l) => l.id === layer)!.name,
          exact: true,
        }),
      ).toHaveAttribute("aria-checked", "true");
      const search = new URL(page.url()).searchParams;
      expect(search.get("layer")).toBe(layer === "terrain" ? null : layer);
      expect(search.get("names")).toBeNull();
      await expectMiddle(page, expected({ layer }));
    }
  });

  test("on Gold the middle is rgb(216, 183, 148)", async ({ page }) => {
    await openMap(page, AT);
    await chooseLayer(page, "gold");
    await expectMiddle(page, [216, 183, 148]);
  });

  test("each of the three Hazards choices, chosen in the legend, sets the URL and the fill", async ({
    page,
  }) => {
    const map = await openMap(page, AT);
    await chooseLayer(page, "hazards");
    for (const hz of ["fire", "declared", "cyclones"] as const) {
      await chooseHazard(page, hz);
      await expect(map).toHaveAttribute("data-layer", "hazards");
      const name = HAZARDS.find((h) => h.id === hz)!.name;
      await expect(
        legend(page).getByRole("button", { name, exact: true }),
      ).toHaveAttribute("aria-pressed", "true");
      const search = new URL(page.url()).searchParams;
      expect(search.get("layer")).toBe("hazards");
      expect(search.get("hz")).toBe(hz === "cyclones" ? null : hz);
      await expectMiddle(page, expected({ layer: "hazards", hz }));
    }
  });
});

test("acceptance row 2: the keys 1 to 9 choose the nine layers in order", async ({
  page,
}) => {
  const map = await openMap(page);
  for (const key of [2, 3, 4, 5, 6, 7, 8, 9, 1]) {
    await page.keyboard.press(String(key));
    await expect(map).toHaveAttribute("data-layer", LAYERS[key - 1].id);
  }
  await page.keyboard.press("0");
  await expect(map).toHaveAttribute("data-layer", "terrain");
});

test.describe("acceptance row 3: the legend", () => {
  test("on Gold: its name, label, period, ends and the median at the tick", async ({
    page,
  }) => {
    await openMap(page, "?layer=gold");
    const card = legend(page);
    await expect(card).toContainText("Gold");
    await expect(card).toContainText("Median weekly household income");
    await expect(card).toContainText("August 2021");
    await expect(card.getByTestId("legend-min")).toHaveText("$900");
    await expect(card.getByTestId("legend-median")).toHaveText("$1,682");
    await expect(card.getByTestId("legend-max")).toHaveText("$3,272");
    await expect(card).toContainText("Australian Bureau of Statistics");
    await expect(card).toContainText("Colour fades where few people live.");
  });

  test("on Housing: 2.9×, 12.2× and 52.9×", async ({ page }) => {
    await openMap(page, "?layer=housing");
    const card = legend(page);
    await expect(card.getByTestId("legend-min")).toHaveText("2.9×");
    await expect(card.getByTestId("legend-median")).toHaveText("12.2×");
    await expect(card.getByTestId("legend-max")).toHaveText("52.9×");
  });

  test("on Black Summer: the 20°S sentence, no tick, and a 'none' swatch", async ({
    page,
  }) => {
    await openMap(page, "?layer=hazards&hz=fire");
    const card = legend(page);
    await expect(card).toContainText(
      "Fire north of 20°S is left out: there the same source maps the yearly burning of the savanna.",
    );
    await expect(card.getByTestId("legend-min")).toHaveText("up to 10%");
    await expect(card.getByTestId("legend-max")).toHaveText("over 90%");
    await expect(card.getByTestId("legend-median")).toHaveCount(0);
    await expect(card).toContainText("none");
  });

  test("the legend changes with the layer chosen in the rail", async ({
    page,
  }) => {
    await openMap(page);
    await expect(legend(page)).toContainText("Where people live");
    await chooseLayer(page, "population");
    await expect(legend(page).getByTestId("legend-min")).toHaveText("0 to 9");
    await expect(legend(page).getByTestId("legend-max")).toHaveText(
      "100,000 or more",
    );
  });
});

test.describe("acceptance row 4: the on-map note", () => {
  const enlarged = data.map.cities.filter((c) => c.enlarged);

  test("at the national view its first line is the general one", async ({
    page,
  }) => {
    await openMap(page);
    const note = legend(page).getByTestId("note-line");
    await expect(note).toContainText(
      "Eleven cities are drawn larger than life, so every region gets a tile.",
    );
  });

  test("at /?r=11703 it names Sydney with ×2.6", async ({ page }) => {
    await openMap(page, "?r=11703");
    const note = legend(page).getByTestId("note-line");
    await expect(note).toContainText("×2.6");
    await expect(note).toContainText("Sydney is drawn 2.6 times its true area");
  });

  test("the list has the eleven enlarged cities and Darwin's sentence", async ({
    page,
  }) => {
    await openMap(page);
    const cities = legend(page).getByTestId("note-city");
    expect(enlarged).toHaveLength(11);
    await expect(cities).toHaveCount(11);
    await expect(cities).toHaveText(
      enlarged.map((c) => `${c.shortName} ×${c.factor.toFixed(1)}`),
    );
    await expect(legend(page)).toContainText(
      "Darwin is drawn at about true size",
    );
    await expect(legend(page).getByTestId("note-list")).not.toContainText(
      "Darwin ×",
    );
  });
});

test("acceptance row 5: badges", async ({ page }) => {
  await openMap(page, `${AT}&layer=badges`);
  const rows = legend(page)
    .getByRole("list", { name: "Badges" })
    .getByRole("listitem");
  await expect(rows).toHaveCount(20);
  const names = [...data.badges.badges, ...data.badges.fallbacks].flatMap(
    (b) => (b.variant ? [b.name, b.variant.name] : [b.name]),
  );
  await expect(rows).toHaveText(names);

  const mining = legend(page).getByRole("button", {
    name: "Mining Hub",
    exact: true,
  });
  await mining.click();
  await expect(mining).toHaveAttribute("aria-pressed", "true");
  expect(new URL(page.url()).searchParams.get("badge")).toBe("mining_hub");
  await expectMiddle(page, [217, 207, 182]);

  // Choosing it again clears it.
  await mining.click();
  await expect(mining).toHaveAttribute("aria-pressed", "false");
  expect(new URL(page.url()).searchParams.get("badge")).toBeNull();
  await expect(mapRoot(page)).toHaveAttribute("data-layer", "badges");
});

test("acceptance row 7: no seams where two paths of one colour meet", async ({
  page,
}) => {
  await openMap(page, "?v=-28.00,79.67,30.00&layer=population&names=0");
  const vp = await viewport(page);
  const side = 120;
  const png = readPng(
    await page.screenshot({
      clip: {
        x: Math.round(vp.x + vp.width / 2 - side / 2),
        y: Math.round(vp.y + vp.height / 2 - side / 2),
        width: side,
        height: side,
      },
    }),
  );
  let worst = 0;
  let at = "";
  for (let y = 0; y < png.height; y++)
    for (let x = 0; x < png.width; x++) {
      const p = png.pixel(x, y);
      const d = Math.max(
        Math.abs(p[0] - 239),
        Math.abs(p[1] - 232),
        Math.abs(p[2] - 213),
      );
      if (d > worst) {
        worst = d;
        at = `(${x}, ${y}) rgb(${p.slice(0, 3).join(", ")})`;
      }
    }
  expect(worst, `worst pixel ${at}`).toBeLessThanOrEqual(6);
});

test("acceptance row 8: from Gosford the note names Sydney", async ({
  page,
}) => {
  await openMap(page, "?r=10201");
  const note = legend(page).getByTestId("note-line");
  await expect(note).toContainText("×2.6");
  await expect(note).toContainText("Sydney is drawn 2.6 times its true area");
});
