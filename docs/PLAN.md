# OzCiv — Plan and Architecture

An interactive strategy-board map of Australia on a hex grid, where every statistical region is a clickable territory carrying real public data, and every number shows its source.

Written 2026-11-28 by the Fable planning session. The build roadmap is in [PHASES.md](PHASES.md). Dataset facts marked ✔ were fetched and tested on 2026-11-28 by research agents; anything marked "to confirm" is checked in session 1.2 before the design depends on it.

---

## 1. Decisions (ratified 2026-11-28)

These are the calls that shape everything else. Each was a recommendation; all ten were accepted unchanged in session 1.0 on 2026-11-28.

| # | Decision | Recommendation | Main alternative, and why not | Status |
|---|---|---|---|---|
| D1 | Region unit | **ABS SA3, 2021 boundaries** (340 regions) | LGAs: Brisbane is one LGA and Sydney about thirty, populations run from under 200 to over a million, boundaries change every year. §5.1 | **Accepted** 2026-11-28 (session 1.0), see [ADR-0002](decisions/0002-sa3-regions-not-councils.md) |
| D2 | Hex strategy | **A real-geography hex grid.** A region is a *territory* of one or more hexes. Every region is guaranteed at least one hex by an optimal seating step, which draws the capital cities larger than life | One hex per region: 340 equal hexes cannot be both a tessellation and the shape of Australia, because roughly half the regions sit inside eight cities (an estimate, measured in session 2.1). §5.7 | **Accepted** 2026-11-28 (session 1.0), see [ADR-0001](decisions/0001-real-geography-hex-grid.md) |
| D3 | Hex size | **About 40 km across** (roughly 5,500 land hexes), chosen from a 32/40/48 km sweep at the Fable gate | Smaller hexes shrink the city distortion but stop reading as hexes at national zoom | **Accepted** 2026-11-28 (session 1.0). Session 2.2 chose **28 km** (11,329 land hexes) from a 28/32/40/48 km sweep, see [ADR-0012](decisions/0012-hex-width-and-grid-freeze.md) |
| D4 | Web stack | **Next.js static site, TypeScript, Tailwind, and a Canvas 2D renderer with no map library** | deck.gl or MapLibre: unneeded at this scale. Karpathy's map runs the same hex count on plain Canvas 2D. §11.2 | **Accepted** 2026-11-28 (session 1.0), see [ADR-0003](decisions/0003-static-site-canvas-renderer.md) |
| D5 | Pipeline | **Python in `scripts/`, outputs committed to the repo.** Vercel builds the site only | TypeScript pipeline: the geometry, raster and network-flow tooling is far stronger in Python | **Accepted** 2026-11-28 (session 1.0), see [ADR-0004](decisions/0004-python-pipeline-committed-outputs.md) |
| D6 | Data vintage | **2021 Census on 2021 boundaries, plus the latest annual series (to 2025)** | Waiting for the 2026 Census: first results are due June 2027, on new boundaries, without DataPacks. §6.5 | **Accepted** 2026-11-28 (session 1.0), see [ADR-0005](decisions/0005-2021-boundaries-and-census.md) |
| D7 | Off-map territories | Christmas Island, Cocos (Keeling) Islands and Norfolk Island as three labelled inset hexes; Jervis Bay seated on the mainland. Amended 2026-11-28: Lord Howe Island is a fourth inset hex | Dropping them: they are populated and part of Australia | **Accepted** 2026-11-28 (session 1.0), see [ADR-0006](decisions/0006-off-map-inset-hexes.md) |
| D8 | Scoring | **Yields are 1–10 decile scores with the raw value always beside them. Badges come from a frozen rule file; the panel shows the rule, the threshold and the tile's own numbers** | Weighted "power scores": unexplainable, and the first thing a critic attacks | **Accepted** 2026-11-28 (session 1.0), see [ADR-0007](decisions/0007-explainable-scoring.md) |
| D9 | Build or fork | **Build our own; read the open-source EarthCiv fork of Karpathy's code for rendering technique; credit Karpathy by name** | Forking usaciv: about 45,000 lines generated in seven hours around US county data. Auditing it costs more than writing the 15% we need | **Accepted** 2026-11-28 (session 1.0), see [ADR-0008](decisions/0008-build-not-fork.md) |
| D10 | Tone | Guardrails in §2.3: no badge keyed to Indigenous population share, an Acknowledgement of Country, dual place names, no "frontier" language, original artwork only | — | **Accepted** 2026-11-28 (session 1.0), see [ADR-0009](decisions/0009-tone-guardrails.md) |

---

## 2. Product

### 2.1 What it is for

A visitor arrives from X or LinkedIn, usually on a phone. Within ten seconds they should recognise Australia, find their own region, and learn one true thing about it they did not know. Three jobs:

1. **Explore** — pan and zoom a map that feels like a strategy game and switch between data layers.
2. **Compare** — open any region, see how it sits against the national median, and put a second region beside it.
3. **Trust** — see where every number came from, how every badge was decided, and where the map bends the truth.

### 2.2 Out of scope for version 1

Turns, units or any game mechanic; accounts; a server, database or API; any LLM at runtime; live data; suburb-level detail below SA3; time sliders.

**Longer-term intent (Renzo, 2026-11-28):** grow OzCiv into a playable game, as Karpathy suggested, once version 1 has shipped. Version 1 stays a map with no game mechanics. Its data model (hexes, territories, yields) is the base a game would build on. A game design needs its own Fable planning session.

**The design (session 8.0, 2026-12-27):** [GAME.md](GAME.md), confirmed by Renzo and recorded in [ADR-0016](decisions/0016-playable-game.md). The Fable review of 2026-12-27 is in its section 11, Renzo's answers to its two questions in section 10, and the second review's eight fixes in section 12. This file stays the spec for the map.

**A data-centre layer: not built (Renzo, 2026-12-12, session 7.0).** A research note of 2026-12-11 proposed NSW planning-register projects as a new facility kind, with a panel of AEMO demand figures. Renzo's ruling: "Don't build it". The reasons put to him, read from the repo: markers show at city zoom only and the note's sources place projects in NSW only, so seven of eight states would be blank; every facility kind is something that exists, and an approved project may never be built; a planning register changes weekly and live data is out of scope above; a Sydney district is one hex, which shows three markers and then "+n"; AEMO's figures attach to no region and the product has no national or state panel (§6.6 already turned AEMO down as eastern-market only). No source was ruled on under [ADR-0011](decisions/0011-data-licence-rule.md), and none of the note's figures from outside the repo was checked. What would reopen it: a national list of operating data centres under a licence that passes ADR-0011. None was found; OpenStreetMap's is share-alike.

### 2.3 Guardrails

- **Nothing invented.** A missing value is shown as missing with its reason. No modelled or interpolated number appears without the word "estimate" next to it.
- **The map admits its own distortion.** Enlarged cities carry a visible note with the enlargement factor (§5.5).
- **Country.** The About page opens with an Acknowledgement of Country. Places with restored or dual names use them (Uluru, K'gari, Kati Thanda–Lake Eyre, Purnululu). The Indigenous population share is shown as a plain statistic and never drives a badge. Badge and layer names avoid "frontier", "unclaimed" and similar colonial framing.
- **Original look.** Hex tiles and yields are a genre convention. Artwork, icons, typefaces and interface layout are our own; nothing is copied from the Civilization games.

---

## 3. Glossary

Moved to [GLOSSARY.md](GLOSSARY.md) in session 1.0 (2026-11-28). That file is the single source for project terms. Renamed there: *capital hex* is now **seat hex**, and the point feature *site* is now **facility**.

---

## 4. Architecture

### 4.1 Shape

```
public sources ──fetch──▶ data/raw/            cache, not committed; manifest.json is committed
                 parse──▶ data/interim/        one tidy table per source, keyed by region or hex
boundaries ──────grid───▶ data/frozen/grid.v1.json
                 join, score, export ─▶ public/data/*.json      committed
                 audit ──▶ docs/DATA_AUDIT.md                   generated section

Next.js build reads public/data/ for pages and share images; the browser reads it for the map.
Vercel runs the Next.js build only: no Python, no network calls, no secrets.
```

The pipeline runs on Renzo's machine. A data refresh is a commit.

### 4.2 Repository layout

```
OzCiv/
  docs/            PLAN.md  PHASES.md  DATA_AUDIT.md  GLOSSARY.md  DESIGN.md  retro.md  decisions/
  scripts/         Python pipeline (uv project)
    ozciv/
      fetch.py         download, checksum, manifest
      sources/         one module per source, all implementing the same interface
      bridge.py        mesh-block lookup: LGA or postcode → region
      metrics.py       per-region ABS metrics
      curated.py       loads and checks the curated lists
      places.py        per-region metrics from points, tracks and polygons; each point's region
      terrain.py       terrain class and features per hex
      hexes.py         per-hex hazards; the hex each point is drawn on
      report.py        the distribution report for the scoring gate
      grid/            landmask.py  seating.py  overrides.json
      hexmath.py
      score.py         yields and badges from the frozen configs
      export.py        writes and validates public/data
      schemas/         one JSON Schema per site file
      audit.py         writes the generated part of DATA_AUDIT.md
    tests/
  data/
    raw/             downloads (ignored)       manifest.json (committed)
    interim/         parsed tables (ignored)
    curated/         hand-built CSVs with a source per row (committed)
    frozen/          grid.v1.json  badges.config.json  yields.config.json
  public/data/     site artifacts (committed)
  src/             Next.js app
    lib/             data loading, hex geometry and hit-testing, scales, URL state
    components/      map/  panel/  sources/
    app/             /  /r/[slug]  /regions  /about
  design/          static mock and share card from session 4.1
  reports/         grid contact sheets, distribution report
  HANDOFF.md
```

Four modules carry the complexity, each behind one small interface:

| Module | Interface | Hides |
|---|---|---|
| `sources/*` | `fetch()` → raw files; `parse()` → one tidy table keyed by region, hex or point | Every publisher's formats and quirks |
| `bridge` | `to_regions(table, from="lga" or "postcode", weight="population")` | Mesh-block arithmetic |
| `grid` | `build(config)` → `grid.v1.json` | Projection, land mask, seating, repair |
| `score` | `evaluate(region_metrics, config)` → yields, badge, traits, with the checks that produced them | Rule evaluation and tie-breaking |

Each `data/raw/manifest.json` entry records: source id, URL, bytes, sha256, licence, publisher, reference period, date retrieved, and whether the file was fetched by script or downloaded by hand. The Receipts drawer is generated from this file, so the site cannot cite a source the pipeline did not use.

### 4.3 Site routes

| Route | Content |
|---|---|
| `/` | The map. All state lives in the URL: `?layer=gold&vs=20604`, and the selected region in the path (next row) |
| `/r/[slug]` | One static page per region with its stats and a share image. This is what gets pasted into X and LinkedIn. It is the map opened on that region, and it is the address the map shows while that region is selected (Renzo, 2026-12-01, [ADR-0015](decisions/0015-region-addresses-and-share-images.md)); an older `/?r=11703` still opens |
| `/regions` | A plain sortable table of every region and metric: the accessible view of the map |
| `/about` | Method, caveats, acknowledgement, credit to Karpathy, licence notices |

Every route is static. Start with Next.js static export; if a needed feature fights it, fall back to ordinary static generation on Vercel. Either way there is no server code.

### 4.4 Dependencies (approved 2026-11-28, session 1.0; anything else is a new ask)

- **Site:** `next`, `react`, `react-dom`, `typescript`, `tailwindcss`, `zod`, `vitest`, `@playwright/test`, ESLint and Prettier. Added 2026-11-28 (session 1.1, approved by Renzo): `eslint-config-next`, `@tailwindcss/turbopack`, and the type packages `@types/node`, `@types/react`, `@types/react-dom`. Added 2026-12-05 (session 6.1d, approved by Renzo): `lighthouse` 13.7.0, a development dependency that measures §13.4's last two rows; it is not shipped and CI does not run it.
- **Pipeline:** `geopandas`, `shapely`, `pyproj`, `pandas`, `pyarrow`, `openpyxl`, `httpx`, `ortools`, `rasterio`, `jsonschema`, `matplotlib`, `pytest`; `xarray` and `netCDF4` were listed for the drought layer, which was cut in session 1.2. They are not approved for anything else. Added 2026-12-07 (Renzo, AUDIT D4): `numpy`, which the pipeline already imported directly and which arrived through other packages. `numpy`, `shapely` and `pyproj` are now declared in `scripts/pyproject.toml`; the locked versions did not change.

- **Tooling:** `uv` manages the Python environment and lockfile (approved with the list).
- **Fonts:** added 2026-12-01 (Renzo, [ADR-0015](decisions/0015-region-addresses-and-share-images.md)): two font files, `RobotoCondensed-Regular.ttf` and `RobotoCondensed-Bold.ttf`, committed under `src/assets/fonts/` with their licence text. They are used only by the build's share-image generator, which is `next/og`, a part of `next`. The site itself still uses system fonts.

No map library, no chart library, no state library, no analytics.

---

## 5. Hex grid generation

### 5.1 Why SA3

| | SA3 (recommended) | LGA |
|---|---|---|
| Count | 340 with geometry ✔ (359 codes including 19 non-spatial) | About 547, varying by year |
| Population balance | Designed to be comparable, mostly 30,000–130,000 people | From under 200 to over 1.2 million |
| Capital cities | Each city splits into many regions of similar size | Brisbane and Canberra are one tile each; Sydney is about thirty |
| Stability | Fixed for the life of the 2021 Census | New edition every year; amalgamations |
| Data joins | A first-class level in the Census packs, Data by Region, income and population releases | Also published, but small shires are heavily affected by ABS cell adjustment |
| Recognisability | Weaker: "Richmond Valley – Coastal" means Byron and Ballina | Stronger: people know their council |

SA3 wins on data reliability and comparability, which is what the badges stand on. The recognisability gap is closed in the interface: every region lists the three best-known places inside it (`aka`, taken from its largest SA2 names), and search matches those names.

Of the 340, **336 are seated on the map** and four far-offshore regions are inset tiles: the three external territories and Lord Howe Island (D7, as amended on 2026-11-28; see [ADR-0006](decisions/0006-off-map-inset-hexes.md)).

### 5.2 Projection and lattice

- Project everything to **GDA2020 / Australian Albers (EPSG:9473)**. It is equal-area, so every hex covers the same ground, and it is the projection Australians are used to seeing.
- Pointy-top hexes on axial coordinates `(q, r)`. Hex width `W` is the distance between neighbouring centres; hex area is `0.866 × W²`.

| W | Hex area | Land hexes |
|---|---|---|
| **28 km** | **679 km²** | **11,329** |
| 32 km | 887 km² | 8,700 |
| 40 km | 1,386 km² | 5,550 |
| 48 km | 1,995 km² | 3,850 |

Session 2.2 chose 28 km and froze the grid ([ADR-0012](decisions/0012-hex-width-and-grid-freeze.md)). The plan had expected 40 km. For reference, Karpathy's US map uses hexes of about 1,600 km², which is 43 km across.

- **Lattice origin:** try an 8 × 8 grid of offsets within one hex period and keep the one with the highest overlap between hex land and true land. Ties go to the smallest offset, so the result is deterministic.

### 5.3 Land mask and islands

- The coastline is the union of the SA3 polygons.
- **A lattice cell is land when at least 40% of it is land.** The threshold is tuned in session 2.1 within 35–50% so that total hex land area is within 1% of true land area. On the frozen grid it is 49%.
- Each land hex gets a landmass id (mainland, Tasmania, each named island). Where two neighbouring hexes belong to different landmasses, the renderer draws a coast edge between them. This is how Kangaroo Island stays visibly separate although Backstairs Passage is narrower than a hex.
- **Overrides** live in `scripts/ozciv/grid/overrides.json`: forced-land and forced-water points given as longitude and latitude with a reason, so they survive a change of hex size. Hard cap of 25. The frozen grid has eight: the toe of the Mornington Peninsula, the Tasman Peninsula, two for Shark Bay's peninsulas, Dirk Hartog Island, the tip of Cape York and the Torres Strait as land, and Western Port as water. At 28 km the land rule alone draws King Island, Flinders Island, Mornington Island, the Yorke Peninsula, Port Phillip Bay and Gulf St Vincent.
- A one-hex ring of sea cells next to land is kept as "coast" for appearance only. It carries no data.

### 5.4 Seating

**The problem.** At 40 km, roughly half of all regions are smaller than one hex, nearly all of them inside the capital cities. Greater Sydney is on the order of 45–50 regions in an area worth about nine hexes. (Both figures are estimates; session 2.1 measures them.) Assigning each hex to the region that covers most of it leaves those regions with nothing.

**The method.** Keep the silhouette fixed and solve one optimisation over which region owns each land hex.

1. For every hex `h` and region `r` compute the land overlap `a(h,r)`.
2. Cost of giving hex `h` to region `r`:

   `cost(h,r) = (1 − a(h,r) / land(h)) + (d(h, r) / W)² + 0.0005 × (d(h, centre_r) / W)²`

   where `d(h, r)` is the distance from the hex centre to the region's true polygon (zero if inside) and `centre_r` is the region's population-weighted centre. A hex wholly inside its region costs almost nothing. Distance is squared, so a far move costs much more than several near ones and neighbouring regions keep their relative positions. The last weight was 0.05 until session 2.2. At that size the term outweighed everything else in a region hundreds of kilometres across, and large outback regions took hexes up to 150 km inside their neighbours. At 0.0005 it stays under 1 everywhere on the grid, less than the cost of any displaced hex, so it only breaks ties ([ADR-0012](decisions/0012-hex-width-and-grid-freeze.md)).
3. Minimise total cost subject to: every hex has exactly one region; **every region has at least one hex**.
4. This is a minimum-cost flow problem on a bipartite graph and has an exact, whole-number optimum. Solve it with OR-Tools. Offer each hex only the regions within 8 hex widths. Costs are scaled to integers, with a tiny index-based term added so that ties break the same way on every run.

**What it does.** Away from the cities nothing moves: the outback, the coast and Tasmania stay geographically exact. On the frozen grid all 187 displaced hexes are city districts. Around each enlarged city the squeezed-out regions take the nearest hexes, their neighbours shift outward to make room, and the city becomes a compact cluster of single-hex districts two to four times its true size. The regions just outside it give up ground and are drawn smaller than life. That is the same visual idea as a large city in a strategy game, and it is disclosed (§5.5).

**Repair pass.** After the solve, any region split into more than one piece keeps the piece containing its seat hex; stray hexes go to the neighbouring region sharing the most edges, never leaving a region empty. Regions that are split by water, in reality or on the drawn grid, are on a whitelist that the repair pass derives (PHASES 2.1, ruling 13). Every repair is logged.

### 5.5 Derived per-hex data

- **Seat hex:** the hex in the territory nearest the region's population-weighted centre, computed from the ABS 1 km population grid.
- **Population per hex:** the region's population spread over its hexes in proportion to the population grid; a displaced hex with no grid population under it takes an equal share. Hex populations always sum to the region's figure.
- **Displaced flag** per hex and **enlargement factor** per enlarged city. There are eleven enlarged cities: every capital city except Darwin, plus the Gold Coast, the Sunshine Coast, Newcastle and Lake Macquarie, and Illawarra. The legend states the factors, for example "Sydney is drawn about 2.6× its true area so each district gets a tile". The eleven factors are in [ADR-0012](decisions/0012-hex-width-and-grid-freeze.md).
- Territory and state borders are derived in the browser from neighbouring hexes and are not stored.

### 5.6 Acceptance

**Hard invariants (must hold, tested in code):**

1. Every land hex has exactly one region. Every seated region has at least one hex.
2. Every territory is one connected piece, except whitelisted regions.
3. Two runs from the same inputs give byte-identical output.
4. Hex land area is within 1% of true land area.

**Soft targets (measured for each candidate width; a miss needs a written acceptance at the gate):**

| Metric | Target |
|---|---|
| Overlap between hex land and true land (intersection over union) | ≥ 0.93 |
| Regions outside the enlarged cities whose seat hex is not displaced (restated at session 2.2; it was "outside capital cities") | ≥ 97% |
| Displacement of city districts, in hex widths | median ≤ 1.5, 95th percentile ≤ 3.5 |
| Pairs of regions within a city that keep their east–west and north–south order | ≥ 90% |
| Truly adjacent regions that end up within two hexes of each other | ≥ 85% |
| Hexes changed by the repair pass | ≤ 1% |

**Silhouette checklist (judged by eye at session 2.2; every item ticked on the frozen grid, see HANDOFF 2026-11-28):** Cape York reads as a peninsula; the Gulf of Carpentaria is a clear bite; the Top End and Arnhem Land; the Kimberley coast; North West Cape; the curve of the Great Australian Bight; Spencer Gulf as a notch with the Eyre and Yorke peninsulas either side; Port Phillip; Tasmania detached with Bass Strait at least four hexes wide; Kangaroo Island, the Tiwi Islands and Groote Eylandt present and separate; each capital's cluster compact and on the correct side of its coast.

### 5.7 Alternatives considered

- **One equal hex per region (tilegram).** With half the regions in eight cities, the result is a population cartogram: a swollen south-east and a vanished interior. The `sugarbag` R package, built for exactly this case in Australia, leaves the outback as scattered single hexes and its authors list the loss of shape as a limitation.
- **Pure geographic grid with no seating** (Karpathy's approach for US counties, with a separate city view). About half our regions would have no hex. It conflicts with the brief that every region is clickable on the map.
- **Two zoom levels with subdividing hexes.** Honest and attractive, but doubles the grid and rendering work. A candidate for version 2.
- **Continuous cartogram before gridding.** Moves the coastline, which is the one thing that must not move.

---

## 6. Datasets

Every source is free, needs no key or login, and is openly licensed. ✔ means the URL was fetched and tested on 2026-11-28. `{ASGS3}` stands for
`https://www.abs.gov.au/statistics/standards/australian-statistical-geography-standard-asgs/edition-3-july-2021-june-2026/access-and-downloads/`

### 6.1 Tier A — the core (the site cannot ship without these)

| Id | Dataset | What we take | Access | Size | Period | Licence |
|---|---|---|---|---|---|---|
| A1 | ABS SA3 boundaries | Region polygons, coastline | `{ASGS3}digital-boundary-files/SA3_2021_AUST_SHP_GDA2020.zip` ✔ | 34 MB shapefile | 2021 | CC BY 4.0 |
| A2 | ABS SA3 allocation file | Names, state, capital-city flag, true area | `{ASGS3}allocation-files/SA3_2021_AUST.xlsx` ✔ | 42 KB | 2021 | CC BY 4.0 |
| A3 | ABS mesh-block allocation files | The bridge (§6.4) | `{ASGS3}allocation-files/MB_2021_AUST.xlsx` ✔, `LGA_2021_AUST.xlsx` to `LGA_2025_AUST.xlsx` ✔, `POA_2021_AUST.xlsx` ✔ | 14–35 MB each | 2021–2025 | CC BY 4.0 |
| A4 | Census 2021 General Community Profile, SA3 | G02 medians · G03 where people were counted · G07 Indigenous status · G15 students · G36 dwellings · G46 labour force · G49 qualification level · G50 field of study · G54 industry | `https://www.abs.gov.au/census/find-census-data/datapacks/download/2021_GCP_SA3_for_AUS_short-header.zip` ✔ | 12.1 MB zip of CSVs | Aug 2021 | CC BY 4.0 |
| A5 | Census 2021 Working Population Profile, SA3 | W09 industry by place of work | `…/datapacks/download/2021_WPP_SA3_for_AUS_short-header.zip` ✔ | 9.5 MB | Aug 2021 | CC BY 4.0 |
| A6 | ABS Data by Region, via the ABS Data API | Population `ERP_P_20` · median employee income `INCOME_2` · businesses `CABEE_5` · house sales `HOUSES_2` and median price `HOUSES_3` · dwelling approvals `BUILDING_4` · rooftop solar `SOLAR_7` · rent stress `STRESS_17` · median rent `RENT_4` | `https://data.api.abs.gov.au/rest/data/ABS,ABS_REGIONAL_ASGS2021/<MEASURES>.SA3..A` with header `Accept: application/vnd.sdmx.data+csv` ✔ | ~300 KB per call | 2021 to 2025 by item | CC BY 4.0 (to confirm on the page) |
| A7 | ABS Regional Population 2024–25 | Population by SA2 and above, 2001–2025; the 1 km population grid | `https://www.abs.gov.au/statistics/people/population/regional-population/2024-25/32180DS0003_2001-25.xlsx` ✔; grid GeoTIFF in the same release (1.1 MB, file name to confirm) | under 3 MB | June 2025 | CC BY 4.0 |
| A8 | ABS Personal Income in Australia 2023–24 | Median and total employee income: Table 5, SA3 tab "Table 5.3". Table 1 is total income (corrected in session 1.2) | `https://www.abs.gov.au/statistics/labour/earnings-and-working-conditions/personal-income-australia/latest-release` → Tables 1 and 5 ✔ (released 27 Nov 2026) | 1 MB xlsx | 2019–20 to 2023–24 | CC BY 4.0 |

One API dataflow (A6) supplies ten metrics at SA3 with a single fetcher. It is the best shortcut in Australian regional data and the reason the housing layer is feasible at all.

### 6.2 Tier B — points, hazards and curated lists

| Id | Dataset | What we take | Access | Size | Period | Licence |
|---|---|---|---|---|---|---|
| B1 | Geoscience Australia, Australian Operating Mines 2025 | 347 operating mines with commodity group | `https://services.ga.gov.au/gis/rest/services/AustralianOperatingMines/MapServer/0/query?where=1=1&outFields=*&outSR=4326&f=geojson` ✔ | 129 KB GeoJSON | 2025 | CC BY 4.0 |
| B2 | Geoscience Australia, Major Power Stations | 430 stations, all states and territories, fuel and MW | `https://services.ga.gov.au/gis/rest/services/Electricity_Infrastructure/MapServer/1` ✔ or `https://d28rz98at9flks.cloudfront.net/151179/151179_01_1.zip` ✔ | 3 MB | edited to Apr 2026 | CC BY 4.0 |
| B3 | Universities (curated) | About 43 main campuses, Group of Eight flag | `data/curated/universities.csv`, coordinates from Wikidata, one Wikidata id per row | — | 2026 | CC0 |
| B4 | Research facilities (curated) | About 25: CSIRO laboratories, ANSTO, the Synchrotron, Pawsey, NCI, the observatories, AIMS (the list is in PHASES 3.1b, ruling 6) | `data/curated/research_facilities.csv`, a source link per row | — | 2026 | — |
| B5 | Wonders (curated) | The 40 in §10 | `data/curated/wonders.csv`, coordinates from Wikidata | — | — | CC0 |
| B6 | NOAA IBTrACS v04r01, South Pacific and South Indian basins | Cyclone tracks since 1980, counted only where the storm was at cyclone strength (PHASES 3.1c, ruling 8) | `https://www.ncei.noaa.gov/data/international-best-track-archive-for-climate-stewardship-ibtracs/v04r01/access/shapefile/IBTrACS.SP.list.v04r01.lines.zip` ✔ and the matching `.SI.` file (to confirm) | 5 MB each | to Nov 2026 | Public, citation requested |
| B7 | NEMA disaster funding activations by council area | Declared disasters by type | `https://data.gov.au/data/dataset/drfa-activation-history-by-lga` ✔ | 368 KB CSV, 2,475 rows | Sep 2017 – Jun 2026 | CC BY 2.5 AU |
| B8 | National Indicative Aggregated Fire Extent 2019–20 | Share of each region and hex burnt in 2019–20, south of 20°S. North of that the same extent maps the yearly burning of the savanna (PHASES 3.1c, ruling 10) | `https://services1.arcgis.com/gtRkYQyUQLMTM1uS/arcgis/rest/services/NIAFED_v20200623/FeatureServer/0` ✔ | one polygon, ~123 MB | Jul 2019 – Jun 2020 | CC BY 3.0 AU |
| B9 | Terrain: NOAA ETOPO 2022 elevation, BOM Köppen climate classes, ABARES Forests of Australia 2023 | Hills and mountains; climate zone; forest fraction per hex | ETOPO by a subset request to NOAA ✔ (about 22 MB at 60 arc-seconds, measured in session 4.1) · Köppen 1991–2020 grid from BOM, to be downloaded by hand (§6.6); it is not on disk yet · forests `https://data.gov.au/data/dataset/c426860e-9b55-404e-9892-e975794018d5/resource/ccf1bac2-6a1a-415b-9dec-01f607b8b8f3/download/geo_tiff.zip` ✔ (71 MB, a Deflate64 zip that Python cannot unpack; the raster inside is 3.1 GB) | — | — | Public domain · BOM terms to confirm · CC BY 4.0 |
| B10 | ABS Value of Agricultural Commodities Produced 2020–21 | Gross value of agriculture at SA2, summed to SA3 | `https://www.abs.gov.au/statistics/industry/agriculture/value-agricultural-commodities-produced-australia/2020-21/VACPDCASGS202021.xlsx` ✔ | 1.4 MB | 2020–21 | CC BY 4.0 |

### 6.3 Tier C — optional (ship only if session 1.2 rules "go")

| Id | Dataset | Use | Why optional |
|---|---|---|---|
| C1 | BOM AGCD monthly rainfall grids, from the NCI server (no login ✔) | Drought: years since 2000 that were among the driest tenth of the twentieth century, per hex | **Cut in session 1.2:** the licence is CC BY-NC 4.0 and the files stop at 2020. (Was: about 125 yearly files; needs two more Python libraries; licence to confirm) |
| C2 | NASA FIRMS yearly fire-hotspot files for Australia ✔ | Satellite-detected fire activity per hex, 2001–2025 | **Cut by Renzo on 2026-11-28:** nothing in §8 uses it. A candidate for a later version. (Was: dominated by routine savanna burning in the north; must be labelled "fire activity", never "bushfire disasters") |

### 6.4 How things are joined

- **Already at SA3** (A4–A8): join on the SA3 code, always read as text.
- **Published by council area or postcode** (B7, and anything similar later): through the **bridge**. ABS publishes no postcode-to-SA3 or council-to-SA3 table. It does publish which SA3, council and postcode every mesh block belongs to, so the bridge builds any conversion from mesh blocks, weighted by population. One tested module replaces every ad-hoc lookup. (Where the mesh-block population counts live is to confirm in session 1.2.)
- **Published at SA2** (B10): SA2s nest exactly inside SA3s, so values are summed; the result is flagged `aggregated_from_sa2`.
- **Points** (B1–B5): matched to the region whose *true* boundary contains them, then drawn on that region's hex nearest the true position. Counting happens on real geography, never on the distorted map. PHASES 3.1e, ruling 3, covers land with no hex, the inset regions and wonders at sea.
- **Grids and polygons** (B6, B8, B9): summarised per hex on true geography. Displaced city hexes take the value at their region's true location.

### 6.5 Vintage and the refresh path

- ASGS **Edition 4** was released on 22 July 2026 and has 348 SA3s. Every dataset above is still published on the 2021 boundaries, so version 1 is built on 2021 boundaries throughout.
- First **2026 Census** results are due June 2027, employment data in October 2027. ABS has said its new download tool will replace DataPacks, so the Census fetchers will need rewriting, and the grid must be regenerated for the new regions. ABS already publishes a 2021-to-2026 SA3 correspondence.
- The source interface in §4.2 exists so that this refresh replaces modules instead of rewriting the pipeline. It is also a natural second launch.

### 6.6 Painful datasets, and what to use instead

| Tempting source | Why it hurts | Use instead |
|---|---|---|
| **ATO Taxation Statistics by postcode** | ATO publishes postcode and SA4 only, no SA3. Postcodes are not statistical areas; many-to-many with regions; small postcodes suppressed | **ABS Personal Income in Australia** (A8): the same tax data, already at SA3 |
| **Gross regional product** | No official figure exists below state level. The only public attempt is an experimental federal estimate at the much larger SA4 level; everything finer is a consultant's model | Do not show GRP. Use median incomes and business counts, which are real |
| **State Valuer-General house prices** | Six formats and definitions; NSW sits behind a Cloudflare challenge; Queensland, WA, SA and Tasmania unverified or paid | **ABS Data by Region `HOUSES_3`** (A6): median price of established house sales at SA3 for 331 of 340 regions, to June 2025 |
| **A "rent stress" Census table** | It is not in the Census packs; only rent ranges and tenure are | **Data by Region `STRESS_17`**: share of renting households paying over 30% of income, at SA3, 2021 |
| **Bureau of Meteorology website** (cyclone database, climate grids) | Rejects script clients | **IBTrACS** for cyclones (B6); **the NCI server** for rainfall grids (C1); the one small Köppen file downloaded once by hand |
| **Historical Bushfire Boundaries** (national fire history) | 312,000 polygons, half of them prescribed burns; WA supplies 25 times the records of South Australia, so a national map mostly shows who kept better records | **Black Summer extent** (B8) per hex and **declared bushfire disasters** (B7) per region |
| **Flood history** | No national flood-history dataset exists. Satellite water observations would need a crawl of thousands of image tiles | **Declared flood disasters** (B7), labelled as declarations, not as flood history |
| **Disaster activations by council** (B7 itself) | The file name carries a date and changes with each update; suburb-level rows are mixed in with council rows; it starts in 2017 although its title says 2006; council codes span several boundary years | Look the file up through the data.gov.au API on every run; keep council rows only; convert through the bridge; label the layer "2017–2026" |
| **Small-area agricultural output** | ABS ended its agricultural census after 2020–21. That year is the last ever at SA2, with high sampling error, and nothing exists at SA3 | Lead with agriculture's share of local jobs (Census). Show 2020–21 gross value as a dated secondary figure (B10) |
| **Tourism Research Australia regional data** | Its own regions, subscription tables, sample too thin for most areas | A Census proxy: accommodation and food jobs, plus dwellings empty on Census night |
| **University campus locations** | No official dataset with coordinates. A raw Wikidata query returns 87 rows including defunct colleges and misses merged institutions | A hand-checked list of about 43 with a fixed Wikidata id per row (B3) |
| **Electricity market data** (AEMO, Open Electricity) | Eastern market only, or needs a key, or has no coordinates | **Geoscience Australia Major Power Stations** (B2): national, with fuel, MW and coordinates |
| **UNESCO World Heritage feed** | The coordinates are blank in the feed | Wikidata coordinates for the 21 Australian sites |
| **National Heritage List spatial data** | Licence is stated inconsistently between its two catalogue records | Use it only as a reading list when curating wonders; redistribute nothing from it |

### 6.7 Access rule

The pipeline identifies itself honestly, with its own name and the repository address. It does not pretend to be a browser. Where a publisher refuses script clients, the plan uses another route: a different publisher of the same data, a published zip, or a one-off download by hand that is recorded as such in the manifest.

Session 1.2 confirms whether Geoscience Australia's service host accepts an honestly named client (it rejects the default name used by command-line tools). If not, B2 comes from its published zip and B1 from its data.gov.au record.

### 6.8 Quirks already known (seeded into `DATA_AUDIT.md`)

- ABS moved its boundary-file paths; old links redirect. Only the 505 MB bundle exists as GeoPackage, so use the shapefile.
- Census CSVs carry 358 rows per table (every SA3 code in the pack, including non-spatial ones), not 340. Large tables are split across files (G54A–D).
- ABS adjusts small Census cells at random. Totals from different tables disagree slightly. Use published medians; never recompute them.
- Data by Region omits suppressed regions entirely instead of flagging them; values can be fractional; the region key is called `ASGS_2021`.
- Personal Income stores numbers as text with thousands separators.
- ABS servers sometimes return a truncated file with a success code, and do not always report a size in advance. Verify every download opens; retry once.
- The 2021 Census was taken during lockdowns in Sydney, Melbourne and Canberra.
- Power-station records carry source dates from 2004 to 2026, and 21 have no capacity.

### 6.9 What session 1.2 settled

Everything marked "to confirm" above was checked in session 1.2 on 2026-11-28. The rulings and the evidence are in `DATA_AUDIT.md`; this is the short version.

- All eight Tier A sources fetch, open and reconcile. Every source has a ruling: go, fallback or cut.
- **Mesh-block population counts** (§6.4) are in the Census "Mesh Block Counts, 2021" workbook, now part of A3.
- **The population grid** (A7) is `apgr25_1_0_0.tif` inside `GEOTIFF.zip`.
- **Data by Region** (A6) is CC BY 4.0 under the ABS copyright page.
- **Geoscience Australia** (§6.7) accepts the honest client, so B1 and B2 come from the planned services.
- **IBTrACS** (B6): the South Indian file exists as `IBTrACS.SI.list.v04r01.lines.zip`.
- **Drought** (C1) is cut. §4.4, §6.3, §7 and §8 have been updated to match.
- **Still open, with Renzo:** the terms for the Köppen climate file (B9), whose page refuses script clients. FIRMS (C2) was cut on 2026-11-28, so its terms no longer need reading.

The readiness check before session 2.1 also measured the estimates in §5.4 and found one region the grid could not seat as specified: Lord Howe Island. Renzo made it a fourth inset hex on 2026-11-28. See the `DATA_AUDIT.md` field note of that date and [ADR-0006](decisions/0006-off-map-inset-hexes.md).

---

## 7. Data schema

All artifacts are static JSON in `public/data/`, validated against JSON Schema on export and against `zod` on load in tests. Types below are the contract.

```ts
// hexes.v1.json — columnar: one array entry per hex; the index is the hex id
type HexFile = {
  version: 1;
  widthKm: number;
  count: number;
  q: number[]; r: number[];          // axial coordinates
  region: number[];                  // region index (position among the 340 regions sorted by code); -1 for coast-ring cells and sea wonders
  kind: number[];                    // 0 land, 1 coast ring, 2 sea wonder, 3 inset hex
  landmass: number[];                // index into map.v1.json's landmasses; -1 where kind is not 0
  pop: number[];                     // persons; sums to the region's population
  displaced: number[];               // 0 or 1
  hazard: { cyclones: number[]; blackSummer: number[] };   // blackSummer in thousandths, 0 to 1000; both -1 where kind is 1 or 2
};

// terrain.v1.json — two arrays aligned with hexes.v1.json (session 3.3e)
type TerrainFile = {
  version: 1;
  count: number;
  terrain: number[];                 // terrain class: 0 desert, 1 grassland, 2 tropical, 3 subtropical, 4 temperate, 5 alpine; -1 where kind is 1 or 2
  feature: number[];                 // terrain features, summed: 1 forest, 2 hills, 4 mountains, 8 salt lake (rules: DESIGN.md §4)
};

// regions.v1.json
type Region = {
  code: string;                      // SA3 code, five characters, always a string
  slug: string;
  name: string;
  aka: string[];                     // up to three well-known places inside
  state: "NSW" | "VIC" | "QLD" | "SA" | "WA" | "TAS" | "NT" | "ACT" | "OT";
  capitalCity: string | null;        // "Greater Sydney" etc., or null
  inset: boolean;                    // true for the four inset regions
  seatHex: number;                   // index into hexes.v1.json; an inset region's is its inset hex
  hexCount: number;
  areaKm2: number;                   // true area, not drawn area
  metrics: Record<MetricId, number | boolean | null>;   // 97 ids: the 93 metrics, in_capital_city and the three quantities
  flags: Partial<Record<MetricId, "not_published" | "low_count" | "estimate" | "aggregated_from_sa2" | "not_applicable">>;
  yields: Record<YieldId, number | null>;   // 1–10
  badge: BadgeResult;
  traits: string[];                  // at most three
  topIndustries: { division: string; share: number; lq: number }[];   // three, by local jobs
  wonders: { id: string; km: number }[];                              // nearest three
};

type BadgeResult = {
  id: string;                        // the badge or fallback badge
  variant: string | null;            // e.g. "renewable_powerhouse" where the badge's variant applies
  margin: number | null;             // how far past its threshold, in spread units; null for a fallback badge
  checks: { metric: MetricId; op: ">=" | "<=" | "<" | "is"; threshold: number | boolean; value: number | boolean | null; pass: boolean }[];
  runnerUp: string | null;
};

// national.v1.json — one entry per metric id
type MetricMeta = {
  id: MetricId; label: string; unit: string;
  sourceIds: string[];               // ids of sources.v1.json; a metric built from two sources lists both
  table: string; period: string;
  counted: "residence" | "workplace" | "";   // where the count is taken
  published: number;                 // how many regions have a value
  median: number | null; deciles: number[] | null; min: number | null; max: number | null;   // null for a true-or-false id
  trueCount?: number;                // a true-or-false id only
};
```

The four inset hexes are not in `grid.v1.json`. The export step places each on the lattice cell that `scripts/ozciv/grid/insets.json` names and writes it with `kind` 3, its own region and landmass −1.

Other files: `points.v1.json` (wonders and facilities with their hex), `map.v1.json` (the twelve cities with their enlargement factors, the landmass names and the four insets), `sources.v1.json` (the Receipts, generated from the manifest and a hand-written table of titles and credits), and `badges.v1.json` and `yields.v1.json` (byte copies of the two frozen configs, so the panel renders the same rules the pipeline ran).

The readiness pass of 2026-11-29 changed this section, and the full contract of each file is in its ticket (PHASES, sessions 3.3b to 3.3e). Terrain moved out of `hexes.v1.json` into its own file, so that everything else can ship before the Bureau's terms for the Köppen grid are read and one file holds everything derived from it. `direction` was dropped from a metric's entry: the panel never colours a number as good or bad (DESIGN.md §5.4). A whole number is written as an integer and any other to six significant digits.

**Size budget:** everything needed for first paint of the map under 500 KB compressed. Hexes are columnar because that compresses to a fraction of an array of objects. Measured in the readiness pass on files mocked from the real data, with gzip at level 9: about 245 KB for every site file together, 21 KB of it the hexes (58 KB as an array of objects).

---

## 8. Metrics, yields and layers

### 8.1 Yields

Every yield is the decile (1–10) of a stated quantity across the regions that have a value: 1 plus the number of decile breaks the quantity is above, where the nine breaks are its 10th to 90th percentiles. Equal values get equal yields. The raw figure, its year and the national median always appear beside it. The quantities, the weights and the scale were frozen at session 3.2 in `data/frozen/yields.config.json` ([ADR-0014](decisions/0014-scoring-calibration.md)).

| Yield | Quantity | Counted where | Source |
|---|---|---|---|
| **Gold** | Median weekly household income | People live | Census G02 |
| **Food** | Agriculture, forestry and fishing share of local jobs; gross value of agricultural production shown where published | Jobs are | Census WPP W09; Data by Region |
| **Production** | Mining + manufacturing + utilities share of local jobs | Jobs are | Census WPP W09 |
| **Science** | Mean of three percentile ranks, each out of 100: adults with a bachelor degree or higher; qualifications in science, IT or engineering; professional, scientific and technical jobs | People live (first two), jobs are (third) | Census G49, G50, WPP W09 |
| **Housing pressure** | Median house price divided by median annual employee income, both for 2023–24 | — | Data by Region; Personal Income in Australia |
| **Hazard** | Count of declared disasters, 2017–2026 | — | NEMA activations (B7) |

A declared disaster counts for a region when the council areas it was declared in hold at least 25% of that region's population, worked out through the bridge.

Production and Food use jobs counted at the workplace, because that is where things are made; it is also what makes fly-in fly-out regions show up. Karpathy's map counts jobs where people live. The 2021 Census ran during lockdowns in Sydney, Melbourne and Canberra, which affects workplace counts there; the About page says so.

A region's **percentile rank** on a measure is 100 times the share of the regions with a value whose value is at or below its own. The three ranks have equal weight, so no one measure can carry the yield. The draft used shares standardised by the median absolute deviation; on the real data the professional-jobs share ran to 16 where the other two stopped near 5, so it was dropped (ADR-0014).

### 8.2 Metrics shown in the panel

| Group | Metrics |
|---|---|
| People | Population (June 2025), five-year growth, density, median age, Indigenous population share |
| Work | Employed residents, local jobs, jobs per employed resident, top three industries with their share and location quotient |
| Money | Median household income (2021), median employee income (2023–24), businesses per 1,000 people (2025) |
| Housing | Median house price and number of sales (year to June 2025), price-to-income, median weekly rent (2021), share of renting households paying over 30% of income (2021) |
| Knowledge | Degree share, science/IT/engineering share, university students, campuses and research facilities |
| Resources | Operating mines by commodity, installed generation by fuel, rooftop solar installations per 1,000 dwellings |
| Hazards | Declared disasters by hazard, cyclones that passed within 100 km at cyclone strength since 1980, share of land burnt in 2019–20 south of 20°S |

A **location quotient** is a region's share of jobs in an industry divided by the national share. A value of 5 means five times the national concentration.

### 8.3 Layers

| Layer | Colours | Unit of colour |
|---|---|---|
| Terrain (default) | Terrain, borders, banners, facilities and wonders | Hex |
| Gold, Food, Production, Science, Housing | The yield's raw quantity | Region, faded by hex population |
| Population | People per hex | Hex |
| Hazards | Sub-choice: cyclones, Black Summer (per hex); declared disasters (per region) | Hex or region |
| Badges | One colour per badge | Region |

On the yield layers a region's colour is its yield: one step of a ten-step ramp for each yield from 1 to 10. The ramps, the breaks for the per-hex layers and the fade formula are in [DESIGN.md](DESIGN.md) §2.2.

**Fading by population.** One outback region can cover 700 hexes and would dominate any coloured map while holding fewer people than a single city district. On region-coloured layers the colour's strength follows each hex's population, so empty country recedes to terrain and the eye lands where people are. Census values are never varied within a region; only the strength of the colour changes.

---

## 9. Specialty badges

### 9.1 How a badge is decided

1. Every rule below is evaluated for every region. A rule passes only if all of its conditions pass.
2. Each passing rule gets a **margin**: how far one named condition, its first with a number, is past the threshold, in spread units of that metric. A **spread unit** is the distance from the metric's median to its 90th percentile, or to its 10th percentile for a "≤" condition.
3. The primary badge is the passing rule with the largest margin. Ties go to the rule listed first. FIFO Outpost replaces Mining Hub whenever both pass, and Finance District replaces Science Campus and Knowledge Suburb.
4. If nothing passes, the first matching fallback applies.
5. Traits are evaluated separately; at most three are shown, in the listed order.

The whole procedure is a pure function of `regions metrics + badges.config.json`. The panel prints each condition with its threshold, the region's value, and a tick or cross, and names the runner-up.

### 9.2 Rules (frozen at session 3.2)

"Local jobs" means jobs counted at the workplace (WPP). LQ is the location quotient. "Touches the sea" is judged on the region's true boundary, not on its hexes. These are the thresholds in `data/frozen/badges.config.json`; [ADR-0014](decisions/0014-scoring-calibration.md) lists what changed from the draft and why.

| # | Badge | Conditions |
|---|---|---|
| 1 | **FIFO Outpost** | Mining ≥ 20% of local jobs **and** local jobs ÷ employed residents ≥ 1.25 **and** ≥ 10% of people counted on Census night usually live elsewhere |
| 2 | **Mining Hub** | Mining ≥ 10% of local jobs |
| 3 | **Ag Heartland** | Agriculture, forestry and fishing ≥ 15% of local jobs |
| 4 | **Finance District** | Finance and insurance LQ ≥ 2.5 **and** local jobs ÷ employed residents ≥ 1.5 |
| 5 | **Government Town** | Public administration and safety ≥ 18% of local jobs |
| 6 | **Science Campus** | Science quantity of 80 or more, out of 100 **and** at least one university main campus or research facility |
| 7 | **Factory Belt** | Manufacturing ≥ 13% of local jobs |
| 8 | **Powerhouse** | Installed generation ≥ 1,000 MW. Shown as *Renewable Powerhouse* when wind, solar and hydro are ≥ 50% of it |
| 9 | **Tourism Coast** | Touches the sea **and** accommodation and food LQ ≥ 1.6 **and** ≥ 15% of private dwellings unoccupied on Census night |
| 10 | **Retirement Coast** | Touches the sea **and** median age ≥ 48 |
| 11 | **Boomtown** | Population growth ≥ 15% over five years **and** at least 10,000 people |
| 12 | **Freight Hub** | Transport, postal and warehousing LQ ≥ 2.0 **and** at least 1,000 local jobs |
| 13 | **Knowledge Suburb** | In a capital city **and** science quantity of 80 or more, out of 100 (no campus needed) |
| 14 | **Commuter Belt** | In a capital city **and** local jobs ÷ employed residents ≤ 0.45 |

Fallbacks, in order: **Remote Country** (density < 0.5 per km²) → **Inner City** (capital city, density ≥ 4,000 per km²) → **Suburbia** (capital city, density ≥ 100 per km²) → **Regional City** (at least 50,000 people) → **Country Shire**.

Traits: *Wonder Host* · *Housing Squeeze* (price-to-income ≥ 26, or ≥ 41% of renting households paying over 30% of income) · *Cyclone Alley* (7 or more cyclones since 1980) · *Black Summer* (≥ 20% burnt in 2019–20) · *Disaster-Prone* (13 or more declarations) · *Solar Rooftops* (44 or more installations per 1,000 dwellings in the latest year) · *High Income* (Gold 10) · *Young* (median age ≤ 32).

### 9.3 Coverage limits (checked at session 3.2)

- Every non-fallback badge lands on between 3 and 60 regions.
- Plain Suburbia covers no more than 25% of regions. Roughly half the regions are in capital cities, so the rules must tell suburbs apart; that is what badges 13 and 14 and the traits are for.
- No rule depends on a metric missing for more than 5% of regions.

Checked on 2026-11-29: all three hold. Badges land on 3 to 29 regions, Suburbia covers 15%, and the most a rule's metric is missing is 2.9% (ADR-0014).

### 9.4 Litmus regions

Expected outcomes, used to catch a miscalibrated rule. If one fails, session 3.2 decides whether the rule or the expectation is wrong and writes down which. Names are confirmed against the boundary file in session 3.1.

| Region | Expected |
|---|---|
| East Pilbara, West Pilbara | FIFO Outpost |
| Bowen Basin – North, Goldfields | Mining Hub or FIFO Outpost |
| Sydney Inner City, Melbourne City | Finance District |
| North Canberra, South Canberra | Government Town |
| Wheat Belt – North | Ag Heartland |
| Dandenong | Factory Belt |
| Latrobe Valley | Powerhouse |
| Surfers Paradise, Port Douglas – Daintree, Whitsunday | Tourism Coast |
| Bribie – Beachmere | Retirement Coast |
| Great Lakes | Retirement Coast or Tourism Coast (it passes both, almost equally) |
| Melton – Bacchus Marsh | Boomtown |
| Wyndham | Boomtown or Freight Hub (it passes both) |
| Botany | Freight Hub |
| Ryde – Hunters Hill, Monash | Science Campus |
| Kimberley, Alice Springs | Remote Country, with Wonder Host |

---

## 10. Wonders

A curated list of 40, held in `data/curated/wonders.csv`. Each row has a name, a kind, a longitude and latitude, and a Wikidata id as the source of the coordinates. (Amended 2026-12-06, session 6.2's audit, F1: this first also asked for a one-line description. None was written and no surface shows one; the line is dropped, not owed.) A wonder is attached to the region that truly contains it and drawn on that region's hex nearest its true position. Reefs are drawn on sea hexes and attached to the nearest coastal region.

| Natural (26) | Built and cultural (14) |
|---|---|
| Great Barrier Reef · Uluru · Kata Tjuta · Daintree Rainforest · Ningaloo Reef · Cradle Mountain · Kakadu · Twelve Apostles · Three Sisters (Blue Mountains) · K'gari · Shark Bay · Purnululu · Kati Thanda–Lake Eyre · Wilpena Pound (Ikara) · The Pinnacles · Mount Kosciuszko · Karijini · Nitmiluk Gorge · Kings Canyon · Whitehaven Beach · Wineglass Bay · Horizontal Falls · Bunda Cliffs (Nullarbor) · Karlu Karlu (Devils Marbles) · Bay of Fires · Franklin–Gordon Wild Rivers | Sydney Opera House · Sydney Harbour Bridge · Melbourne Cricket Ground · Parliament House · Royal Exhibition Building · Port Arthur · Fremantle Prison · Budj Bim eel traps · Brewarrina fish traps · Murujuga rock art · Snowy Mountains Scheme · Parkes radio telescope · Kalgoorlie Super Pit · MONA |

Rules: several wonders may share a hex and are drawn as a stack. "Nearest wonders" in the panel is straight-line distance from the region's population centre to the wonder's true position. Sacred sites are shown as places, with no activity icons.

A "Big Things" layer (Big Banana, Big Merino and the rest) is a deliberate version-2 hook for sharing, not part of version 1.

---

## 11. Interface

### 11.1 Layout

This section is the plan as written before session 4.1. [DESIGN.md](DESIGN.md) is now the spec for how everything here looks and for the panel; where the two differ, DESIGN.md wins.

**Desktop**

```
┌────────────────────────────────────────────────────────────────┬─────────────────┐
│ OzCiv   [ search a place… ]                     About · Share  │  PARRAMATTA     │
│                                                                │  Suburbia       │
│ ◉ Terrain                                                      │  aka Westmead…  │
│ ○ Gold                                                         │                 │
│ ○ Food                         the map                         │  Gold 7  Food 1 │
│ ○ Production                                                   │  Prod 3  Sci 8  │
│ ○ Science                                                      │                 │
│ ○ Housing                                                      │  stats with the │
│ ○ Population                                                   │  national median│
│ ○ Hazards                                                      │                 │
│ ○ Badges                                                       │  Why this badge │
│                                                                │  Nearest wonders│
│ legend · national median · "Sydney drawn at 2.6×"       [+][−] │  [Compare]      │
│                                                 Data & Sources │                 │
└────────────────────────────────────────────────────────────────┴─────────────────┘
```

**Phone:** the map fills the screen. Layers are a row of chips across the top. Tapping a tile raises a bottom sheet with three heights: a peek (name and badge), half, and full. Session 4.1 dropped the yields from the peek ([DESIGN.md](DESIGN.md) §5.6).

**Panel order:** name, the places inside it, the badge, "Why this badge" with every condition, traits; yields; stats, each with a marker for the national median and the words "higher than N% of regions"; the region's own distortion; nearest wonders; Compare. Every number has its source and year one tap away. Session 4.1 set this order, and what the panel never shows; [DESIGN.md](DESIGN.md) §5 is the spec.

**Compare:** press Compare, then tap a second tile. Each metric becomes one horizontal track on a percentile scale with three markers: the national median, tile A, tile B. Raw values are printed at the right. A percentile scale is used so that dollars, percentages and counts line up on one chart.

**Data & Sources drawer:** one row per dataset from `sources.v1.json`: title, publisher, period, licence, link, date retrieved, how many regions it covers, and how gaps were handled. A second tab, "Where the map bends the truth", lists the enlargement factors, the lockdown caveat and every known quirk from `DATA_AUDIT.md`.

**Zoom tiers:** national (a city label for each of twelve cities and banners for the largest other regions), state, city (every name and marker). The thresholds are in [DESIGN.md](DESIGN.md) §3.1. **Keys:** `/` search, arrows move to a neighbouring region, `c` compare, `1`–`9` layers, `Esc` closes.

**Accessibility:** the canvas is not readable by a screen reader, so search, the panel and `/regions` together must give access to every number without the map. Colour ramps are chosen to survive colour-blindness; no meaning rests on colour alone.

### 11.2 Renderer

Canvas 2D, no library.

- **Base canvas:** terrain or layer colour, borders, coast, banners and icons for the visible hexes plus a margin. Redrawn only when the layer changes or a pan or zoom settles.
- **During a gesture:** the cached base is moved and scaled as a bitmap, which costs almost nothing per frame. It is briefly soft while pinching and snaps sharp about 120 ms after the gesture ends.
- **Overlay canvas:** hover and selection outlines, redrawn every frame.
- **Hit-testing:** arithmetic from pointer position to axial coordinates to hex id. No lookup structure or picking buffer.
- **Labels:** drawn on the base canvas per zoom level, with a greedy pass that keeps the most populous regions' banners when they would overlap.
- The panel, legend, search and controls are ordinary HTML.

If frame-time targets are missed after this is in place, the fallback is a WebGL library, which is a new dependency and Renzo's call (PHASES session 4.2).

---

## 12. `DATA_AUDIT.md`: the build-in-public log

One file, two parts.

1. **Generated tables**, rewritten by `ozciv audit` between marker comments on every pipeline run: per source the bytes, checksum, rows read, rows kept, regions matched out of 340, values missing and why; per join the match rate and every unmatched key; per metric its distribution summary; grid metrics; repair-pass counts.
2. **Field notes**, written by hand and never overwritten: dated entries of anything surprising, each with what was expected, what was found, and what we did about it. These are the raw material for posts.

The file is seeded today with the findings from this planning session.

As of 2026-12-07 `ozciv audit` writes the Grid table's header and no row. The row in the file was written by hand that day, and the field note of that date keeps its values. Ticket L1 in `docs/PHASES.md` teaches the command to write it.

---

## 13. Verification criteria

### 13.1 Data

- All 340 regions present; 336 seated and 4 inset.
- The Census population summed over every SA3 code in the pack, including the non-spatial ones, is within 0.05% of the published national count. The difference is logged, and so is the number of people in non-spatial codes, who appear on no tile. ABS adjusts small cells at random, so totals never match to the person.
- Ten spot values match the ABS website exactly: median household income, median rent, population and (where published) median house price for one metropolitan and one remote region, plus the national median age and the national count of employed persons.
- Every metric is present for at least 98% of regions, or its gap is explained in the audit.
- Every row of every curated file has a source link.
- Rebuilding from the raw cache reproduces `public/data/` byte for byte.

### 13.2 Grid

§5.6 in full.

### 13.3 Five journeys (Playwright, desktop and phone)

1. Load the map, search "Byron", land on the right region with its panel open.
2. Tap a tile, read a stat, open its source.
3. Open "Why this badge" and see every condition with threshold and value.
4. Compare two tiles and read the chart.
5. Open a region link cold and get the same view; its share image exists.

### 13.4 Performance

| Measure | Target |
|---|---|
| Frame time during a scripted pan and pinch, desktop | 95th percentile ≤ 16.7 ms |
| Same, phone emulation at 4× CPU slowdown | 95th percentile ≤ 22 ms, no frame over 50 ms |
| Real phone | Renzo pans and pinches for a minute without visible stutter |
| Data needed for first paint | ≤ 500 KB compressed |
| JavaScript for first load | ≤ 200 KB compressed, counting what a current browser downloads: the `nomodule` polyfills are left out (Fable's ruling, 2026-12-01; PHASES §7, shared ruling 7) |
| Largest contentful paint on a 4G line of 9 Mbit/s and 60 ms, the processor slowed four times (the line named by Renzo on 2026-12-05; before that the row said "a throttled 4G profile" and named none. PHASES §8, session 6.1d) | ≤ 2.5 s |
| Lighthouse, phone, median of five (of three until 2026-12-05; Fable's ruling, since the runs of `/regions` range from 74 to 99: PHASES §8, session 6.1d, ruling 2) | Performance ≥ 90, Accessibility ≥ 95 |

### 13.5 Honesty

- No number in the interface lacks a source and a period.
- Every badge shows its rule.
- Every distortion in the map is listed in the drawer.
- A stranger, asked "is any of this made up?", can answer from the site alone.

---

## 14. Risks and open questions

| Risk | Likelihood | Response |
|---|---|---|
| Enlarged cities look wrong rather than deliberate | Medium | That is what the Fable gate in session 2.2 is for. Levers: hex size, cost weights, overrides. Last resort is the two-zoom design in §5.7 |
| Suburbs all get the same badge | Medium | Coverage limits in §9.3; badges 13–14 and traits; calibrated against real distributions |
| A source moves or changes format mid-build | Medium | Raw files are cached with checksums; ABS already moved its boundary-file paths once and updates files in place |
| 2021 Census data looks dated at launch | Certain | Say so plainly, lead with the 2025 series where they exist, and treat the June 2027 Census release as the sequel post |
| Canvas performance on older phones | Low | Proven at this scale by Karpathy's map; fallback named in §11.2 |
| "Civ" in the name | Low | Descriptive of a genre; no assets or look are copied (§2.3). Renzo's call whether to keep the name |

**Open questions: answered by Renzo on 2026-11-28 (session 1.0)**

- **Domain:** build on the free `*.vercel.app` address and decide on a custom domain at session 6.3, before deploy. **Decided 2026-12-06 (Renzo): the free address, https://oz-civ.vercel.app. A custom domain can be added later.**
- **Analytics:** none in version 1. Vercel's platform request counts are enough.
- **Repository visibility:** public from the first push. Creating the repo and every push stay Renzo-only.
- **Name:** keep OzCiv as the working title and confirm it before the launch kit (session 6.4). **Confirmed 2026-12-06 (Renzo): OzCiv.**
