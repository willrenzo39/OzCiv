# OzCiv — Build Phases

Companion to [PLAN.md](PLAN.md). PLAN says *what* is being built and why; this file says *who builds it, in which session, with which skill, and how we know a step is finished*.

Written 2026-11-28 by the Fable planning session. Tightened the same day in the ship-loop retrofit, after session 1.2. Section references like "PLAN §5" point into PLAN.md.

---

## 1. How the work is routed

Routing follows the `fable-orchestration` skill: **architect + delegate**. Fable makes a judgment call once, writes it down, and never touches it again. Opus does the token-heavy work from that written artifact. The seam between the two is always a file.

| Tier | Used for | Share of work |
|---|---|---|
| **Fable** | Calls where taste or a hard tradeoff decides the outcome: the hex-grid sign-off, scoring calibration, visual direction, the end-to-end audit | 4 short sessions, about 10–15% of tokens |
| **Opus** | Everything with a clear spec: pipeline, ingestion and joins, scaffolding, components, tests, performance, deployment | 13 sessions |
| *Sonnet-eligible* (marked **S**) | Routine tail inside an Opus session: curated CSV rows, commits, doc filing, README | Opus stays the accountable owner |

Two notes on the tiers:

- You asked for a Fable-or-Opus owner on every task, so every task has one. The skill itself describes three tiers; tasks marked **S** are the ones it would hand to Sonnet. Run them as Sonnet subagents from the Opus session when you want the saving, or leave them with Opus.
- The skill text names "Opus 4.8" and "Fable 5" because it was verified in July 2026. Read "Opus" here as the current Opus tier and "Fable" as the current Fable tier. Its two "re-check at use time" items still apply: the reroute behaviour below is undocumented and may have changed.

### Session rules (apply to every session)

1. **One model, one effort level per session, chosen at the top.** Both are part of the prompt-cache key; switching mid-session re-reads everything uncached. A different tier means a different session.
2. **Scope fits in half a context window.** Each session below is sized for that. If context passes ~50% early, stop at the next task boundary and hand off; do not push on.
3. **Every session ends the same way:** `checkpoint` → overwrite `HANDOFF.md` (template in §9) → three lines in `docs/retro.md` → `/clear`.
4. **Fable sessions** start with the skill's pre-run checklist and end with a tier-tagged list: each open item marked *Opus-ready*, *still-needs-Fable*, or *Renzo-only*. Fable applies verification discipline inline and does **not** invoke the `verification-discipline` skill (your global config notes it has rerouted Fable to Opus). No prompt to Fable asks it to explain or show its reasoning step by step, for the same reason.
5. **Opus build sessions** work test-first (`tdd`); `renzo-code-quality` and `renzo-testing` fire on their own. Before any "ready" claim: `verification-discipline`, then `review` plus a `renzo-security` pass.
6. **Look up the library before coding against it.** Context7 for Next.js, GeoPandas, Shapely and OR-Tools at the start of any session that uses them.
7. **Subagent fan-out is by dimension, at most 5, cost stated first** (your compute-budget rule). Parsers split by source family, not by table.
8. **One-way doors wait for Renzo:** adding a dependency outside PLAN §4.4, creating the GitHub repo, any deploy, any public post, and changing a frozen artifact (`grid.v1`, `badges.config.json`).
9. **Git (approved 2026-11-28, session 1.0):** one branch per session named `p<phase>/<session>-<slug>`; the session commits to its branch at the end. Approving this file is the standing request for those commits. Pushes and merges to `main` stay with you.

**Ship-loop.** Renzo's `ship-loop` skill is the standing rule from 2026-11-28. Each session below is one ticket. Before a build session starts, a Fable readiness pass checks its ticket against the skill's pre-build checklist and tightens it here; §2 shows how far that has got. Each session still ends with its own three lines in `docs/retro.md` (rule 3). After it hands off, Fable adds an entry in the ship-loop template below them. A retro fix is committed only after Renzo approves it.

OzCiv is its own track. It is not a GUVNOR queue item, and it is public-facing, so the review and security gates apply before anything ships.

Sessions with a judgment call have their own kickoff prompt below. For every other session the kickoff is:

```
Read HANDOFF.md, then session <id> in docs/PHASES.md and the PLAN.md sections it cites.
Do that session only, to its acceptance checks, then hand off.
```

### Standing blocks for the project `CLAUDE.md` (written in session 1.1)

Taken from the skill's prompt kit, so kickoff prompts can stay short:

```
When you have enough information to act, act. Give a recommendation, not a survey.
Do the simplest thing that works; no features, refactors or abstractions beyond the task.
Before reporting progress, check each claim against a tool result from this session; say so when something is unverified.
PLAN.md and the frozen artifacts are the spec. If the spec is wrong or silent, stop and write the question into HANDOFF.md as still-needs-Fable; do not improvise a design decision.
```

---

## 2. Phase map

| Phase | Goal | Sessions | Fable gate |
|---|---|---|---|
| 1 | Ratify decisions, scaffold, prove every data source downloads | 1.0, 1.1, 1.2 | — |
| 2 | The hex grid: Australia that looks like Australia, every region seated | 2.1, 2.2 | **2.2** grid sign-off |
| 3 | Metrics, yields and badges from real data | 3.1a, 3.1b, 3.2, 3.3 | **3.2** scoring calibration |
| 4 | Visual direction and the map renderer | 4.1, 4.2 | **4.1** visual direction |
| 5 | Inspect, compare, receipts, share pages | 5.1, 5.2 | — |
| 6 | Audit, performance, deploy, launch kit | 6.1, 6.2, 6.3, 6.4 | **6.2** end-to-end audit |

Order is strict, with two exceptions:

- 4.1 (visual direction) needs only PLAN.md and can run any time after 1.0. It must finish before 3.1b, because it defines the terrain classes that 3.1b computes.
- 3.1a (ABS core) does not need the frozen grid. It can run once 2.1 is merged, while 2.2 waits.

### Readiness (checked 2026-11-28, after session 4.1)

| Session | Type | Blocked by | Readiness |
|---|---|---|---|
| 2.1 Grid generator | AFK, Opus | Nothing | **Opus-ready** |
| 2.2 Grid sign-off | Fable gate | 2.1 merged | **Done** 2026-11-28: 28 km, `grid.v1` frozen ([ADR-0012](decisions/0012-hex-width-and-grid-freeze.md)) |
| 3.1a ABS core | AFK, Opus | 2.1 merged (both sessions change `scripts/uv.lock`) | **Done** 2026-11-28, merged (PR #8) |
| 3.1b Points, hazards, curated lists | AFK, Opus | 4.1 merged; Renzo's Köppen file, the unpacked forest raster and the FIRMS decision | Not ready: it needs a short Fable readiness pass. See the session, "Carried from session 2.2" in §4 and "Carried from session 4.1" in §6 |
| 4.1 Visual direction | Fable gate | Nothing | **Done** 2026-11-28 on `p4/4.1-visual-direction`, awaiting Renzo's merge: direction C, [DESIGN.md](DESIGN.md), [ADR-0013](decisions/0013-visual-direction-and-place-names.md) |
| 3.2, 3.3, phases 5 and 6 | | | Not checked yet. Each gets its readiness pass before it starts |

---

## 3. Phase 1 — Foundations and source recon

**Why first:** the plan stands on roughly a dozen public downloads. Proving they fetch, parse and reconcile before any design depends on them is the cheapest risk reduction available.

### Session 1.0 — Ratify the decisions · Opus · effort medium

| # | Task | Model | Why this model | Skills | Output |
|---|---|---|---|---|---|
| 1 | Walk Renzo through decisions D1–D10 (PLAN §1) and record each as accepted or changed | Opus | The hard calls are already written; this is a structured interview against a document | `grill-with-docs` | `docs/decisions/ADR-001…` one per changed or contested decision |
| 2 | Seed the glossary from PLAN §3 | Opus **S** | Filing | `grill-with-docs` | `docs/GLOSSARY.md` |

`grill-with-docs` is used in place of `grill-me` because the answers must land in the glossary and ADRs, which is what that skill does.

- **Acceptance:** every decision in PLAN §1 carries a status and date; no term in the glossary has two meanings.
- **If a decision is overturned** (most likely D2, the hex strategy): mark the affected PLAN sections *still-needs-Fable* in HANDOFF.md and book one Fable session to re-plan only those sections before session 2.1.

```
Kickoff: Read docs/PLAN.md §1–§3. Use grill-with-docs to interview me on decisions D1–D10, one at a
time, recommending an answer for each. Record outcomes as ADRs and seed docs/GLOSSARY.md. No code.
```

### Session 1.1 — Scaffold · Opus · effort medium

| # | Task | Model | Why this model | Skills | Output |
|---|---|---|---|---|---|
| 1 | `git init`, first commit of `docs/`, `.gitignore` (raw data, caches), project `CLAUDE.md` with the standing blocks above | Opus **S** | Mechanical | `writing-for-agents` | repo, `CLAUDE.md` |
| 2 | Next.js app at repo root: TypeScript strict, Tailwind, static export, lint and format, Vitest, Playwright, one placeholder page | Opus | Standard scaffolding to a known layout | `renzo-architecture`, `renzo-testing`, `/setup-lint` | app skeleton, `npm run lint`, `typecheck`, `test`, `build` |
| 3 | Python pipeline project in `scripts/` (uv, pinned lockfile): CLI entry `ozciv`, the `Source` interface, the fetch module with manifest (PLAN §4.2), pytest | Opus | Well-specified module with one interface | `tdd`, `renzo-architecture` | `scripts/ozciv/…`, `data/raw/manifest.json` format |
| 4 | Dependency audit of both lockfiles | Opus | Checklist work | `renzo-security` | note in HANDOFF.md |

- **Acceptance:** `npm run build` emits a static `out/`; `uv run --project scripts ozciv --help` lists `fetch`, `grid`, `build`, `audit`; all four web checks and `pytest` pass; no dependency outside PLAN §4.4.
- `/setup-project` is deliberately not used: it scaffolds a SaaS (auth, database) that this static site does not need.

### Session 1.2 — Source recon · Opus · effort medium

| # | Task | Model | Why this model | Skills | Output |
|---|---|---|---|---|---|
| 1 | Implement a fetcher per Tier A source (PLAN §6.1); download once, record URL, bytes, sha256, licence, retrieved date | Opus | Ingestion | `tdd` | `data/raw/*`, manifest |
| 2 | Profile each file: row counts, key column, null rate, code formats; reconcile the Census population total and the SA3 count against the published figures | Opus | Bulk verification | `verification-discipline` | `DATA_AUDIT.md` generated section |
| 3 | Probe every Tier B and C source (PLAN §6.2–6.3) and rule each one go, fallback, or cut | Opus | Rule is mechanical: PLAN names the fallback for each | `verification-discipline` | go/no-go table in `DATA_AUDIT.md` |
| 4 | Field notes: anything surprising, dated | Opus **S** | Prose filing | `checkpoint` | `DATA_AUDIT.md` field notes |

May fan out up to 4 Sonnet subagents by source family (ABS, Geoscience Australia, hazards, curated lists), roughly US$4.

- **Acceptance:** every Tier A source is in the manifest with a checksum; the number of SA3s with geometry equals the figure in PLAN §5.1; the Census population summed over every SA3 code in the pack, non-spatial ones included, is within 0.05% of the national count published by ABS, with the exact difference and the non-spatial head-count logged (ABS randomly adjusts small cells, so it will not match to the person); every source has a row in `DATA_AUDIT.md`; any failed source has been swapped to its PLAN fallback and logged.

**HANDOFF gate, Phase 1 → 2:** manifest complete; `DATA_AUDIT.md` has real row counts; the go/no-go table is filled; nothing in the tier-tagged list is *still-needs-Fable* unless a decision was overturned.

**Gate status: passed, 2026-11-28.** Session 1.2 is merged (PR #3) with both CI checks passing. Re-checked in the retrofit against the files on disk: the manifest has 17 entries for 8 sources and all 17 checksums match; 340 SA3s have geometry; the Census total over 358 codes is 25,422,730; the rulings table has 22 rows. No decision was overturned. Two licence checks stay open with Renzo (Köppen and FIRMS); Phase 2 needs neither.

---

## 4. Phase 2 — The hex grid

**Why it has a Fable gate:** whether the result reads instantly as Australia, and whether the enlarged cities look deliberate, is a judgment made by eye. The algorithm is specified exactly in PLAN §5, so building it is Opus work.

### Session 2.1 — Grid generator · Opus · effort high

- **Type:** AFK
- **Blocked by:** nothing.
- **Branch:** `p2/2.1-grid-generator`, from `main`.

**User stories**

- As Renzo at the 2.2 gate, I can read one summary and the contact sheets and compare the candidate grids without running anything.
- As a later pipeline session, I can load a candidate grid file and rely on its invariants without re-checking them.
- As a visitor, every seated region has a hex I can click.

| # | Task | Model | Why this model | Skills | Output |
|---|---|---|---|---|---|
| 1 | Hex maths module: axial coordinates, neighbours, hex↔point, edge masks; tests over a seeded random sample | Opus | Pure functions with a textbook spec | `tdd` | `scripts/ozciv/hexmath.py` + tests |
| 2 | Land mask: projection, lattice, land-fraction rule, origin search, island and override handling (PLAN §5.2–5.3) | Opus | Specified step by step | `tdd` | `scripts/ozciv/grid/landmask.py` |
| 3 | Seating: overlap table, cost function, min-cost flow, contiguity repair, seat hex, per-hex population (PLAN §5.4–5.5) | Opus | Heavy but fully specified | `tdd`, `renzo-code-quality` | `scripts/ozciv/grid/seating.py` |
| 4 | Sweep the candidate hex widths; for each write the metrics below and a contact sheet | Opus | Batch execution | `verification-discipline` | `reports/grid/<width>/`, `reports/grid/summary.md` |

- Effort is high because the flow model and repair pass are the one place where a subtle bug produces a plausible-looking wrong map.

**Out of scope**

- Choosing the hex width, tuning the cost weights or adding real overrides. Build what is specified and report the numbers. If a soft target is missed, report it; session 2.2 decides what to do.
- Writing anything under `data/frozen/`. Freezing is session 2.2.
- Terrain, hazards or any metric per hex (3.1b), site artifacts such as `hexes.v1.json` (3.3), and any file under `src/`.
- Placing the inset hexes, and naming landmasses other than the mainland and Tasmania.
- Any dependency beyond `ortools`, `rasterio`, `matplotlib` and `jsonschema` (PLAN §4.4). `hypothesis` is not on the list, so write sample-based tests with a seeded random generator.

**Rulings where PLAN §5 is silent.** Made in the retrofit on 2026-11-28. They are part of this session's spec.

1. **Inputs.** Region polygons come from the `a1-sa3-boundaries` parse. A region is in a capital city by `GCCSA_NAME_2021` in A2: "Greater …", or "Australian Capital Territory". The population grid is `apgr25_1_0_0.tif` in the A7 zip. It is in EPSG:3577, not the grid's EPSG:9473; confirm that from the file. Transform the centres of its cells to EPSG:9473 as points, and never resample the raster. A datum shift of under 2 m does not matter at 1 km cells, so do not let `pyproj` download transformation grids. A region's population is its June 2025 estimate in the A7 table.
2. **Candidate widths.** 32, 40 and 48 km (D3), plus 28 km as an extra candidate. The extra one is there because the measured figures favour smaller hexes: at 40 km, 64% of regions are smaller than a hex, and Adelaide needs at least 8 times its true area.
3. **Inset regions** are a config list: 90101 Christmas Island, 90102 Cocos (Keeling) Islands, 90104 Norfolk Island, and 10803 Lord Howe Island (added by Renzo on 2026-11-28; see [ADR-0006](decisions/0006-off-map-inset-hexes.md)). Inset regions are left out of the land mask, the true land area and seating, and the grid file lists them with no hex. This session therefore seats 336 regions. If a seated region has no candidate hex, stop with an error that names it.
4. **Axes.** The centre of hex `(q, r)` is at `x = x0 + W × (q + r/2)` and `y = y0 − W × (√3/2) × r`, in EPSG:9473 metres. `q` grows to the east and `r` grows to the south. `(x0, y0)` is the lattice origin chosen in ruling 6, measured from (0, 0) in EPSG:9473. The grid file lists land hexes and coast-ring cells together, sorted by `r`, then `q`. A hex's id is its position in that list.
5. **True land** is the union of the seated regions' polygons. The true land area and every "true" comparison use it.
6. **Land mask, in this order for each width.**
   - Origin: try `x0 = i × W/8` and `y0 = j × (√3/2) × W/8` for `i` and `j` from 0 to 7, with the land rule at 40%. Keep the offset with the highest overlap (intersection over union) between hex land and true land. Break ties by the smallest `i + j`, then the smallest `j`.
   - Threshold: at that origin, try each whole percentage from 35 to 50. Keep the one whose total land-hex area is closest to the true land area. Break ties towards 40.
   - Then apply the overrides. Record the offset and the threshold in the metrics.
7. **Landmasses.** Dissolve true land into separate landmasses. A land hex belongs to the landmass that supplies most of the land inside it. Id 0 is the largest landmass (the mainland) and 1 is the second largest (Tasmania). Every other landmass that owns at least one hex follows, by falling true area. A forced-land hex with no land inside it takes the nearest landmass. The grid file lists each landmass with its id, its true area and the longitude and latitude of its centre. Only the first two get names. (Session 2.2 then named all fifteen landmasses of the frozen grid.)
8. **Coast ring.** Every lattice cell that is not land and touches a land hex is a coast-ring cell, with no region.
9. **Overrides.** Create `scripts/ozciv/grid/overrides.json` with an empty list. Implement forced land and forced water, and test them with made-up points. Add no real overrides.
10. **Seating inputs.** `a(h, r)` is the area of hex `h` inside region `r`'s polygon. `land(h)` is the area of true land inside the hex; when it is zero (a forced-land hex) the first cost term is 1. A region is offered a hex when its polygon is within 8 hex widths of the hex's centre. The population-weighted centre is the mean position of the grid cells whose centres fall inside the region, weighted by population. If the region has no grid population, use the polygon's centroid, or its `representative_point()` if the centroid falls outside the polygon.
11. **Solver.** One formulation that works with OR-Tools min-cost flow: each hex supplies one unit; a hex-to-region arc has capacity 1 and the integer cost; each region drains to the sink through one arc of capacity 1 with a large negative cost and one uncapped arc of cost 0. After solving, assert that every region's capacity-1 arc is used. The integer cost of an arc is `round(cost × 10⁴) × K + rank`, where `rank` is the region's position when regions are sorted by SA3 code and `K` is the number of land hexes times the number of seated regions, plus 1. That keeps all the tie-break terms together smaller than one unit of scaled cost. Build the graph from hexes sorted by id and regions sorted by code. Before solving, assert that the largest possible total cost fits in a signed 64-bit integer. Test that shuffling the order of the input rows does not change the output.
12. **Seat hex.** The hex in the territory whose centre is nearest the population-weighted centre. Break ties by the lowest hex id. Work it out after the solve and before the repair pass.
13. **Repair pass.** A territory's pieces are its groups of touching hexes, where hexes on different landmasses never count as touching. A territory may keep one piece on each landmass. This is the whitelist in PLAN §5.4; it is derived, not kept by hand. Where a territory has several pieces on one landmass, it keeps the piece holding its seat hex, or the largest piece if none does (ties: the piece with the lowest hex id). Every other piece is a stray. Work in rounds. In each round, take the stray hexes in hex-id order and give each one to the other region, on the same landmass, that shares the most edges with that hex under the assignment as it stands at that moment (ties: the lowest SA3 code). A stray hex with no such neighbour yet is skipped until a later round. Stop after a full round that changes nothing. A piece that is still stray then is kept when none of its hexes shares an edge with a hex of another region on the same landmass. Sea cells cut such a piece off on the drawn grid, so its region is **split by water** and is listed in the metrics as `split_by_water`. Once the rounds have stopped, every leftover stray should meet this test. Check it anyway: a leftover stray that does touch another region on its landmass is a bug, so exit non-zero and hand off. (Amended 2026-11-28 after the first sweep. The first wording asked that no other region have a hex anywhere on the landmass. That failed 28 and 32 km on mainland hexes the grid cuts off: Shark Bay in Gascoyne 51102, and the Cobourg Peninsula in Daly – Tiwi – West Arnhem 70203.) The repair pass never moves a seat hex. Log every change.
14. **Displaced hex.** A hex is displaced when it shares no land with its region's polygon: `a(h, r) = 0`.
15. **Population per hex.** Let `P` be the region's population and `n` its number of hexes. Each displaced hex gets `P / n`. The rest of `P` is split among the other hexes in proportion to the grid population that lies in both the hex and the region, counted by grid-cell centre. If that is zero for all of them, split it equally. Round to whole people by largest remainder (ties: the lowest hex id), so the territory sums to `P` exactly.
16. **Enlargement.** Drawn area divided by true land area, for each capital city and also for each SA4 (`SA4_NAME21` in A1). The SA4 figures matter because four city groups outside the capital cities are also enlarged: Gold Coast, Sunshine Coast, Newcastle and Lake Macquarie, and Illawarra.
17. **Tests need no data.** CI has no `data/raw/` and no network. Unit tests run on made-up geometry: a few squares for regions and a small in-memory raster. Only the sweep uses the real boundaries.

**Confirmed after the first sweep (Fable, 2026-11-28).** Session 2.1 made six choices where this ticket was silent. All six stand:

1. The cost of each region's capacity-1 arc is `(regions + 1) × max arc + 1`, capped at `INT64_MAX ÷ (3 × nodes)` because OR-Tools rejects larger costs. The answer is the exact optimum only when every capacity-1 arc is used, so that assertion stays, and the summary reports for each width whether the cap was applied.
2. The repair pass recomputes the strays at the start of each round and re-checks each stray hex at the moment it is processed.
3. `land(h)` is the sum of `a(h, r)` over the seated regions.
4. Ties: a hex's landmass goes to the larger landmass; the threshold goes towards 40, then to the lower value; a grid-cell centre on a border goes to the lower SA3 code; a forced-land hex goes to the nearest landmass, then to the larger one.
5. View extents: South-east Queensland is Greater Brisbane plus the Gold Coast and Sunshine Coast SA4s; Tasmania is the state's regions; the Top End is the box 129–137.5°E, 10.8–16°S.
6. `--sweep` records a failed width, carries on with the others, and still exits 1.

**Metric definitions.** Every one goes in `metrics.json`. The targets are in PLAN §5.6.

| Key | Definition |
|---|---|
| `land_iou` | Area of (hex land ∩ true land) ÷ area of (hex land ∪ true land) |
| `land_area_ratio` | Hex land area ÷ true land area. Hard invariant: between 0.99 and 1.01 |
| `seat_not_displaced_outside_capitals` | Share of seated regions outside capital cities whose seat hex is not displaced. Also list the displaced ones with their SA4 |
| `city_displacement` | For each region in a capital city, the distance from its seat hex's centre to its polygon, in hex widths (zero if inside). Report the median and the 95th percentile, overall and per city |
| `order_kept` | For each pair of regions in the same capital city and each axis (east–west, north–south), compare the order of the two population-weighted centres with the order of the two seat-hex centres. Skip an axis when the true centres are less than half a hex width apart on it. The metric is the share of comparisons where the order is the same. Equal seat-hex coordinates count as not kept |
| `adjacent_within_two` | Among pairs of seated regions whose polygons are within 100 m of each other, the share whose territories are at most two hex steps apart. Touching territories are one step apart |
| `repair_changed_share` | Hexes reassigned by the repair pass ÷ land hexes |
| Counts and settings | Land hexes; coast-ring cells; districts; displaced hexes; regions smaller than one hex, split into capital-city and other; enlargement per capital city and per SA4; landmasses of 200 km² or more that got no hex, with centre and area (override candidates for 2.2); origin offset; land threshold; sha256 of the A1 and A7 input files. Run time goes in `summary.md` only, because `metrics.json` must be identical between runs |

**Outputs**

- `reports/grid/<width>/grid.json`, the candidate grid. It holds the hex width, the coordinate system, the origin, the land threshold and the cost weights; the hexes as columns (`q`, `r`, kind, region code, landmass, displaced, population); one row per region (code, seat hex id, hex count); the inset regions; and the landmasses. Write a JSON Schema for it at `scripts/ozciv/grid/grid.schema.json` and validate on write. Use the `kind` codes of PLAN §7: 0 for a land hex and 1 for a coast-ring cell. A coast-ring cell has region `""`, landmass −1, displaced 0 and population 0. To keep two runs byte-identical, the file holds integers and strings only: the hex width in whole metres; the origin as the two offset indices `i` and `j` from ruling 6; the land threshold as a whole percentage; each cost weight as a decimal string; areas in whole km²; longitudes and latitudes in whole microdegrees. Serialise with sorted keys and `\n` line endings. `metrics.json` may hold decimals, rounded to six places.
- `reports/grid/<width>/metrics.json`, and `reports/grid/summary.md` with one row per width.
- A contact sheet per width, as PNGs at most 2,000 px wide and under 500 KB each: `national`, `national_silhouette` (land hexes in one colour, with no borders or labels), one view per capital city, `south_east_queensland`, `tasmania` and `top_end`. Every view except the silhouette draws the true coastline as a thin line over the hexes, plus territory borders, coast edges and a dot on each seat hex. City views also label each territory with its region name and hatch the displaced hexes. A city view covers that city's territories plus three hexes of margin. Any legible colours will do: this is a diagnostic, not the site's design.
- `ozciv grid --width <km>` builds one candidate and `ozciv grid --sweep` builds all four. Both exit non-zero if a hard invariant fails. Neither writes to `data/frozen/`.
- Add `reports/` to `.prettierignore`. Without it, the "Site" CI job fails its format check on the generated files.

**Finish line**

```
uv sync --project scripts --locked
uv run --project scripts pytest scripts/tests
uv run --project scripts ozciv --help
uv run --project scripts ozciv fetch a1-sa3-boundaries a2-sa3-allocation a7-regional-population
uv run --project scripts ozciv grid --sweep
uv run --project scripts ozciv grid --sweep
npm run format:check
```

The `fetch` line is needed only if `data/raw/` is empty. The second sweep must leave every `grid.json` and `metrics.json` with the same sha256 as the first. Then session rule 5 applies (`verification-discipline`, `review`, `renzo-security`), and the test suite runs once more in a fresh clone of the branch, as it did in sessions 1.1 and 1.2.

- **Acceptance, for all four widths:** the four hard invariants of PLAN §5.6 hold. Every land hex has exactly one region and every seated region has at least one hex. Every territory is one connected piece on each landmass, apart from the regions listed as `split_by_water`. Two runs give a byte-identical `grid.json`. Hex land area is within 1% of true land area. Every metric above is in `metrics.json`. The summary and every contact-sheet view exist. `data/frozen/` is untouched and `overrides.json` is empty.
- **If context passes about 50% before task 3 starts:** hand off after task 2, with the land mask and the `national_silhouette` pictures committed. The next session picks up at task 3.

### Session 2.2 — Grid sign-off · **Fable** · effort high · short

| # | Task | Model | Why this model | Skills | Output |
|---|---|---|---|---|---|
| 1 | Read the summary, the metrics and the contact sheets; choose the hex width | Fable | Legibility against recognisability is a taste tradeoff | `fable-orchestration` | `docs/decisions/<next number>-hex-width-and-grid-freeze.md` |
| 2 | Rule on overrides: forced land and water cells, island handling, shape of each enlarged city (at most 25 overrides, each with a reason) | Fable | Cartographic judgment | `fable-orchestration` | `scripts/ozciv/grid/overrides.json` |
| 3 | Adjust cost weights if the cities look wrong; at most two re-runs, each run by an Opus subagent | Fable decides, Opus re-runs | Fable's tokens go to the decision, not the run | — | final metrics |
| 4 | Rule on the city groups outside the capital cities (Gold Coast, Sunshine Coast, Newcastle, Wollongong): whether the enlargement note and the glossary term cover them, and how the "outside capital cities" target is restated | Fable | What the map admits about itself is a product judgment | — | the same decision record; `docs/GLOSSARY.md` |
| 5 | Place the inset hexes on the lattice in open sea, and name the landmasses that own hexes | Fable | Cartographic judgment | — | grid config; PLAN §7 if `kind` needs a new value |
| 6 | Freeze the grid: an Opus subagent re-runs `ozciv grid --width <chosen>` with the final overrides and copies its `grid.json` to the frozen path; record the sha256 | Fable | Sign-off | — | `data/frozen/grid.v1.json` |

- **Type:** Fable gate. It needs taste, so it is not an AFK ticket.
- **Blocked by:** 2.1 merged. The list of inset regions is final: four, with Lord Howe Island ([ADR-0006](decisions/0006-off-map-inset-hexes.md)).
- **Reading order, to keep the session short:** `reports/grid/summary.md` first. Then, for each width, `national_silhouette`, `national`, Sydney, Melbourne and `south_east_queensland`. Open the other views only for the width that is leading.
- **Known before the sweep** (measured on the boundary file, 2026-11-28; details in the DATA_AUDIT field notes):
  - Regions smaller than one hex: 204 of 340 at 32 km, 216 at 40 km and 225 at 48 km.
  - The least a city can be enlarged is its number of regions divided by its true area in hexes. At 40 km that is 8.1× for Adelaide, 5.9× for Canberra, 5.5× for Melbourne, 5.3× for Sydney, 4.9× for Hobart, 4.5× for Perth, 3.4× for Brisbane and 1.7× for Darwin. At 32 km Adelaide is 5.2× and Sydney 3.4×. At 48 km Adelaide is 11.6× and Sydney 7.6×.
  - The Gold Coast has 10 regions in 1.3 hexes of true area at 40 km. Its displaced regions alone will push "regions outside capital cities whose seat hex is inside their true boundary" below its 97% target. Task 4 exists for this.
  - Adelaide's districts may be seated across Gulf St Vincent on Yorke Peninsula, because the cost uses straight-line distance. Check for it.
- **Acceptance:** every item on the silhouette checklist (PLAN §5.6) ticked; soft targets met or each miss accepted in writing; `ozciv grid --width <chosen>` reproduces `data/frozen/grid.v1.json` byte for byte; its sha256 recorded in HANDOFF.md.
- Fable edits only `overrides.json` and config constants in this session. Any code change it wants goes into the tier-tagged list as *Opus-ready*.

```
Kickoff: Read docs/PLAN.md §5, session 2.2 in docs/PHASES.md and reports/grid/summary.md, then open
the contact sheets in the reading order the session gives. Choose the hex width, rule on overrides
and the other tasks, and freeze grid.v1. Delegate re-runs to an Opus subagent. End with the
tier-tagged hand-off list.
```

**Session 2.2 result (2026-11-28).** Hex width 28 km. The centre weight in the seating cost went from 0.05 to 0.0005 (one re-run), and `overrides.json` holds eight overrides. The four inset hexes are placed in `scripts/ozciv/grid/insets.json`, and all fifteen landmasses are named. Every ruling and number is in [ADR-0012](decisions/0012-hex-width-and-grid-freeze.md).

**Carried from session 2.2.** These change what later tickets must say. Each goes into that session's readiness pass:

- **3.1b:** the grid has 11,329 land hexes, not about 5,550. The four inset hexes are not in `grid.v1.json`, so their terrain comes from each island's own boundary, not from the sea cell they are drawn on. A wonder or facility on land with no hex (nine islands of 200 km² or more, and every smaller one) needs a rule; the nearest hex of its own region is the obvious one.
- **3.3:** the export reads `insets.json`, checks that each cell is open sea at least three cells clear of the coast ring, and writes it with `kind` 3 (PLAN §7). It also carries each region's hex count and true area, which is all the panel needs to show a region's own enlargement factor.
- **4.1 and 5.x:** the on-map note and the "Where the map bends the truth" tab list the eleven enlarged cities, not only capital cities, and the other distortions that ADR-0012 lists under "What the map still gets wrong". 4.1 also decides how an inset hex is framed and whether traditional island names are shown. (Done in session 4.1: [DESIGN.md](DESIGN.md) §6.)
- **4.2 and 6.1:** 12,059 cells are drawn, about twice what PLAN §11.2 assumed. Measure the redraw after a gesture settles against PLAN §13.4 before anything else.

**HANDOFF gate, Phase 2 → 3:** `grid.v1.json` frozen with hash; the hex-width decision record written in `docs/decisions/`; the "cities enlarged" factors recorded for every city the map enlarges (the UI must disclose them).

**Gate status: passed, 2026-11-28, subject to Renzo's merge.** `data/frozen/grid.v1.json` has sha256 `b90e3f54a1ff5cda50a8516a0976d55deb3cdb3b6d9113812be2edea3ef670a3`, and `ozciv grid --width 28` rebuilds it byte for byte. The decision record is ADR-0012, and it lists the factor for each of the eleven enlarged cities. Renzo confirmed the width, the inset placement, the landmass names and the Torres Strait hex on 2026-11-28.

---

## 5. Phase 3 — Metrics, yields and badges

**Why it has a Fable gate:** badge thresholds and composite weights decide whether the map says true and interesting things. They can only be set well against the real distributions, which exist after session 3.1.

### Session 3.1a — ABS core · Opus · effort medium

| # | Task | Model | Why this model | Skills | Output |
|---|---|---|---|---|---|
| 1 | Census parsers: medians, population, labour force, industry, qualifications, tenure and rent, dwellings (PLAN §6.1) | Opus | Ingestion and joins on a shared key | `tdd` | tidy tables keyed by SA3 code |
| 2 | Population estimates, growth, income release | Opus | Same | `tdd` | same |
| 3 | The mesh-block bridge (PLAN §6.4) with tests against ABS totals | Opus | One deep module reused by every non-ASGS join | `tdd`, `renzo-code-quality` | `scripts/ozciv/bridge.py` |
| 4 | Generated audit tables: rows in, rows out, match rate, suppressed or missing cells per source | Opus | Mechanical | `verification-discipline` | `DATA_AUDIT.md` |

- **Type:** AFK
- **Blocked by:** 2.1 merged, because both sessions change `scripts/uv.lock`. It does not need the frozen grid.
- **Branch:** `p3/3.1a-abs-core`, from `main`.

**User stories**

- As Fable at the 3.2 gate, I can see every ABS-based metric for every region, with each gap explained.
- As a later session, I can convert any council or postcode table to regions with one call.

**Out of scope**

- Yields, deciles and badges (3.2 and 3.3).
- Facilities, hazards, terrain and anything per hex (3.1b).
- Writing `public/data/` (3.3), and any new top-level `ozciv` command.
- Any dependency beyond PLAN §4.4. `pyarrow` is approved if a cache of the mesh-block table is wanted.

**Rulings where PLAN is silent or superseded.** Made in the retrofit on 2026-11-28.

1. **One module.** Metric arithmetic lives in a new module, `scripts/ozciv/metrics.py`. `region_metrics(tables)` takes the parsed table of each source, keyed by source id, and returns one row for each of the 340 regions, one column per metric id below, and a flag for each missing value. `ozciv audit` already parses every source; it passes those tables in and fills the Joins and Metrics tables in `DATA_AUDIT.md`. Task 4 adds only those two tables: the per-source profile exists.
2. **Income.** Median employee income is A8 Table 5 (SA3 tab "Table 5.3"), for 2023–24. Table 1 (total income) and Data by Region `INCOME_2` are not shown. Use `INCOME_2` only as a cross-check: its latest year, 2023, is the same series for 2022–23.
3. **Bridge.** `scripts/ozciv/bridge.py` is built on the `a3-mesh-blocks` parse and weighted by `persons`, the 2021 Census count for each mesh block. `weights(from_, edition)` returns one row per pair of source code and SA3 code, with the people they share. `to_regions(table, from_, edition, columns)` spreads additive columns by those shares. `from_` is `"lga"` (editions 2021 to 2025) or `"postcode"` (2021 only). This signature replaces the one sketched in PLAN §4.2. A source unit with no people (two postcodes and the non-spatial council codes) gets no weights and is logged as unmatched. Checks: the weights sum to the mesh-block total; the shares of every source unit that has people sum to 1; a council wholly inside one region maps to it entirely.
4. **Missing and small values.** A region absent from a source is `not_published`. It is shown as no data, never as zero. Any metric this module works out by dividing one count by another is set to missing and flagged `low_count` when the count underneath is under 100. That covers the shares, the location quotients, `jobs_per_employed_resident` and the two per-1,000 rates. It does not cover `density` or any figure ABS publishes ready-made (medians, prices, `rent_stress_share`). Session 3.2 may change the 100.
5. **Units.** Every share is a fraction from 0 to 1. `STRESS_17` is published as a percentage, so divide it by 100.
6. **Data by Region years.** Year N means the year ended June N. "Latest year" is the newest year the measure has.
7. **National shares** for location quotients use every code in the Working Population pack, the non-spatial ones included.
8. **Census columns.** Check each column's short name in the pack's metadata workbook, then write it into the code. Use published medians and never recompute one. There is no tenure metric, although task 1 mentions tenure.
9. **Industry divisions** are named by their ANZSIC letter in lower case: `industry_share_a` (agriculture, forestry and fishing) to `industry_share_s` (other services), and the same for `industry_lq_`.
10. **Spot values** (PLAN §13.1). The metropolitan region is Parramatta and the remote one is East Pilbara. Record the ten published values in `data/curated/spot_values.csv`, each with the address of the ABS page it was read from. "Population" here is the June 2025 estimate. The eight regional values must match the pipeline exactly. The two national ones are handled differently, because the SA3 pack holds no national figures: the national median age is recorded with its source and not checked, and employed persons summed over all 358 codes in G46 must come within 0.05% of the published national count. If the ABS site refuses the honest client, stop and list the ten for Renzo to read in a browser.
11. **Where the checks run.** `pytest` uses made-up inputs only, because CI and a fresh clone have no `data/raw/`. Every check against the real files (spot values, bridge totals, the `INCOME_2` cross-check) runs inside `ozciv audit`, which exits 1 if one fails.
12. **The Joins table** has one row for each source joined to the 340 regions, and one row for each bridge edition showing its source units, how many got weights and which were unmatched.

**Metric definitions**

| Id | Definition | Source |
|---|---|---|
| `population` | Estimated resident population, June 2025 | A7 |
| `population_growth_5y` | `population` ÷ the June 2020 estimate, minus 1 | A7 |
| `density` | `population` ÷ true area in km² (`AREA_ALBERS_SQKM`) | A7, A2 |
| `median_age` | Published median age of persons, 2021 | A4 G02 |
| `indigenous_share` | Aboriginal and/or Torres Strait Islander persons ÷ all persons, 2021 | A4 G07 |
| `employed_residents` | Employed persons aged 15 and over, counted where they live | A4 G46 |
| `local_jobs` | Employed persons counted at their place of work, all industries | A5 W09 |
| `jobs_per_employed_resident` | `local_jobs` ÷ `employed_residents` | — |
| `industry_share_<division>` | Local jobs in each of the 19 industry divisions ÷ `local_jobs`. The denominator includes "inadequately described" and "not stated" | A5 W09 |
| `industry_lq_<division>` | `industry_share_<division>` ÷ the national share of that division | A5 W09 |
| `visitor_share` | People counted in the region on Census night who usually live in a different SA2 ÷ all people counted there | A4 G03 |
| `median_household_income_weekly` | Published median total household income, 2021 | A4 G02 |
| `median_employee_income` | Median employee income, 2023–24, in dollars a year | A8 Table 5 |
| `businesses_per_1000` | Businesses (`CABEE_5`, latest year) ÷ the population of the same year × 1,000 | A6, A7 |
| `median_house_price` | Median price of established house transfers, latest year (`HOUSES_3`) | A6 |
| `house_sales` | Number of established house transfers in the same year (`HOUSES_2`) | A6 |
| `price_to_income` | `HOUSES_3` for the year to June 2024 ÷ `median_employee_income` | A6, A8 |
| `median_rent_weekly` | Median weekly rent, 2021 (`RENT_4`) | A6 |
| `rent_stress_share` | Renting households paying over 30% of income in rent, 2021 (`STRESS_17`) | A6 |
| `unoccupied_dwelling_share` | Unoccupied private dwellings ÷ all private dwellings, 2021 | A4 G36 |
| `degree_share` | People with a bachelor degree or higher (bachelor, graduate diploma or certificate, postgraduate) ÷ people aged 15 and over. The 15-and-over total is in G46 | A4 G49 |
| `stem_share` | People whose highest qualification is in natural and physical sciences, information technology, or engineering and related technologies ÷ people aged 15 and over | A4 G50 |
| `university_students` | People attending a university or other higher education institution | A4 G15 |
| `solar_installations_per_1000_dwellings` | `SOLAR_7` (latest year) ÷ private dwellings (2021) × 1,000. `SOLAR_7` counts the installations made in that year, not a running total, so label it that way | A6, A4 G36 |
| `in_capital_city`, `state` | From the allocation file | A2 |

`BUILDING_4` (dwelling approvals) is fetched with the other Data by Region measures but is not a version 1 metric.

**Finish line**

```
uv sync --project scripts --locked
uv run --project scripts pytest scripts/tests
uv run --project scripts ozciv audit
uv run --project scripts ozciv audit
```

`ozciv audit` must exit 0 with the Joins and Metrics tables filled, and the second run must leave `DATA_AUDIT.md` unchanged. Then session rule 5 applies, and the test suite runs once more in a fresh clone.

- **Acceptance (3.1a alone):** every metric above has a value for at least 334 of the 340 regions, or the Metrics table gives the reason for its gap; the ten spot values match; the bridge tests pass. Gaps already known: house price and house sales cover 331 regions, `price_to_income` covers 330, and the Other Territories are missing from Personal Income.

**Session 3.1a result (2026-11-28).** `scripts/ozciv/metrics.py` gives 60 metrics, plus `state` and `in_capital_city`, for the 340 regions. `scripts/ozciv/bridge.py` covers council editions 2021 to 2025 and postcodes for 2021. `ozciv audit` fills the Joins and Metrics tables and exits 1 when a spot value, the `INCOME_2` cross-check or a bridge total fails. Every metric has a value for at least 334 regions except the three known gaps: house price and house sales 331, `price_to_income` 330. The Metrics table names every flagged region. The ten spot values are in `data/curated/spot_values.csv`; the national employed count is derived from QuickStats (DATA_AUDIT field note of this date). Columns follow the ticket, with one addition: the flag for metric `x` is the column `flag_x`. The bridge functions take the mesh-block table as a keyword-only `mesh_blocks=` argument, so tests can pass in made-up mesh blocks.

### Session 3.1b — Points, hazards, curated lists · Opus · effort medium

| # | Task | Model | Why this model | Skills | Output |
|---|---|---|---|---|---|
| 1 | Mines and power stations: point-in-region on true geography, then per-hex placement | Opus | Ingestion | `tdd` | region and hex tables |
| 2 | Hazards: cyclone tracks per hex, disaster declarations through the bridge, the Black Summer extent | Opus | Ingestion | `tdd` | hazard tables |
| 3 | Curated CSVs: wonders (PLAN §10), universities and research sites (PLAN §6.2); every row cites its source | Opus **S** | Careful transcription with citations | `verification-discipline` | `data/curated/*.csv` |
| 4 | Terrain per hex | Opus | Raster summary | `tdd` | hex terrain table |
| 5 | Distribution report: per metric the min, p10, median, p90, max, the top and bottom five regions, and the null count; plus the litmus regions from PLAN §9.4 | Opus | Prepares exactly what the Fable gate needs and nothing more | — | `reports/distribution_report.md` |

- **Type:** AFK
- **Blocked by:** 4.1 merged (the terrain rules); and Renzo, for the Köppen file and its terms, for the unpacked forest raster (item 9) and for the FIRMS decision. 2.2 is merged.
- **Readiness: not Opus-ready.** It still needs a short Fable pass to write its out-of-scope list and its finish line, and to fold in "Carried from session 2.2" (§4) and "Carried from session 4.1" (§6). What is already settled:

1. **Drought is cut** (source C1, session 1.2). Build no drought table, layer or panel line.
2. **Fire hotspots** (source C2) have no layer or metric in PLAN §8. The recommendation is to cut them, and the decision is Renzo's (see HANDOFF.md). Build nothing from them until then.
3. **Power stations.** Use `attribute_source_date` as the record's date, because `feature_source_date` is mostly empty. Drop the 10 decommissioned stations.
4. **Curated lists.** Universities: one row for the main campus of each provider that TEQSA registers in its "Australian University" category. Research facilities: draft the list from the kinds named in PLAN §6.2. Session 3.2 reviews that list, because the Science Campus badge depends on it.
5. **Disaster declarations.** Keep council rows only. Match each council code against the council editions from 2025 back to 2021 and use the newest edition that contains it; log any code that matches none. A declaration counts for a region when the councils it names hold at least 25% of the region's population, through the bridge.
6. **Hazard and facility metrics.**

   | Id | Definition |
   |---|---|
   | `declared_disasters`, and one count per type | Declarations that count for the region, September 2017 to June 2026 |
   | `cyclones_100km` | Distinct storms since 1980 whose track passes within 100 km of the region's polygon. Per hex: within 100 km of the hex's centre |
   | `black_summer_share` | Burnt area inside the region ÷ the region's true land area. Per hex: the share of the hex's land that burnt |
   | `coastal` | The region's polygon lies within 1 km of the outer edge of true land |
   | `generation_mw`, `renewable_share` | Installed capacity of the stations inside the region's polygon; wind, solar and hydro ÷ the total |
   | `mines`, `campuses`, `research_facilities` | Counts of the points inside the region's polygon; mines also by commodity group |
   | `agricultural_value_2020_21` | Gross value of agricultural production, 2020–21, summed from SA2 to the region (source B10) and flagged `aggregated_from_sa2` |

   A displaced hex takes its region's value for the per-hex hazards (PLAN §6.4).
7. **Terrain** is [DESIGN.md](DESIGN.md) §4: six terrain classes, four terrain features, the three measures, the four inset hexes set by hand, and five checks that must pass (§4.4). A failed check stops the session.
8. **The Köppen file is NetCDF.** Try to read it with `rasterio`. If its build cannot read NetCDF, stop and ask: `netCDF4` was listed only for the drought layer. The Bureau's page offers it as "Download: Grid" under product IDCJCM0006, with the choices "Köppen – major zones" and "Köppen – minor zones", each for "1991–2020". Renzo downloads both. Their numeric codes have not been seen; DESIGN.md §4.4 check 3 says which to use and when to stop.
9. **The forest raster's zip cannot be unpacked by Python.** `geo_tiff.zip` (71 MB) is compressed with Deflate64, which `zipfile` refuses, and the raster inside is 3.1 GB. Renzo unpacks `aus_for23.tif` once by hand, and the manifest records it as a manual step; or he approves a package that reads Deflate64. The attribute table is a separate 45 KB CSV, `aus_for23_attributes.csv`, on the same data.gov.au record, and the honest client fetches it.
10. **Elevation** is one OPeNDAP request to NCEI for the ETOPO 2022 60 arc-second surface grid, about 22 MB (DESIGN.md §4.2 gives the rows and columns). The server answered 503 once and then worked: retry before ruling it down.

- **Acceptance (3.1a + 3.1b):** every metric in PLAN §8 is present for at least 98% of regions or its gap is explained in `DATA_AUDIT.md`; ten spot values match the ABS website (list in PLAN §13.1); every curated row has a source URL; a full rebuild is deterministic.

### Session 3.2 — Scoring calibration · **Fable** · effort high · short

| # | Task | Model | Why this model | Skills | Output |
|---|---|---|---|---|---|
| 1 | Set final thresholds and priority for each badge against the real distributions | Fable | Scoring-model tradeoff | `fable-orchestration`, `why-when-what` | `data/frozen/badges.config.json` |
| 2 | Set the composite weights for Science and Production; confirm the yield scale | Fable | Same | `fable-orchestration` | `data/frozen/yields.config.json` |
| 3 | Check the litmus regions and the coverage limits (PLAN §9.3–9.4); write down every threshold changed from the PLAN draft and why | Fable | The honesty of the map depends on these being defensible | — | `docs/decisions/<next number>-scoring-calibration.md` |

- Input is `reports/distribution_report.md` and PLAN §8–§9 only. Fable does not open raw data; that is how the session stays short.
- **Acceptance:** all litmus regions land on their expected badge or the miss is explained; coverage limits hold; both config files frozen with hashes.

```
Kickoff: Read docs/PLAN.md §8–§9 and reports/distribution_report.md. Calibrate badge thresholds and
yield weights against the real distributions, check the litmus regions, freeze both config files and
write the scoring decision record in docs/decisions/. End with the tier-tagged hand-off list.
```

### Session 3.3 — Scoring and export · Opus · effort medium

| # | Task | Model | Why this model | Skills | Output |
|---|---|---|---|---|---|
| 1 | Badge and yield evaluator driven only by the frozen configs; golden tests for the litmus regions | Opus | Implementation of a frozen spec | `tdd` | `scripts/ozciv/score.py` |
| 2 | Export every artifact in PLAN §7 with schema validation; write `sources.v1.json` from the manifest | Opus | Mechanical | `tdd` | `public/data/*.json` |
| 3 | Review before hand-off | Opus | Required gate | `review`, `renzo-security`, `verification-discipline` | findings fixed or listed |

- **Acceptance:** all artifacts validate against their schemas; golden tests pass; total data payload within the PLAN §7 budget; `uv run --project scripts ozciv build` reproduces identical files from the raw cache.

**HANDOFF gate, Phase 3 → 4:** artifacts committed in `public/data/`; both configs frozen; `DATA_AUDIT.md` complete enough to write the first build-in-public post from.

---

## 6. Phase 4 — Visual direction and the map renderer

### Session 4.1 — Visual direction · **Fable** · effort high

Can run any time after session 1.0. It must finish before session 3.1b.

- **Type:** Fable gate. **Blocked by:** nothing.
- **Changed since the plan was written:** the drought layer was cut in session 1.2, so design no drought view. The four inset hexes need a designed home; Lord Howe Island is now one of them ([ADR-0006](decisions/0006-off-map-inset-hexes.md)). Four city groups outside the capital cities are also enlarged, so the "cities enlarged" note may list more than eight places (session 2.2 decides).

| # | Task | Model | Why this model | Skills | Output |
|---|---|---|---|---|---|
| 1 | Visual language: terrain palette, layer colour ramps that survive colour-blindness, typography, banner and badge iconography, motion | Fable | Taste; the difference between a data viz and something people share | `frontend-design`, `fable-orchestration` | `docs/DESIGN.md` |
| 2 | Decide what the inspect panel shows first, second and never, on desktop and on a phone | Fable | Product judgment about what a visitor needs | `why-when-what` | panel spec in `docs/DESIGN.md` |
| 3 | One self-contained static mock of the key screen (map, one selected tile, panel open) and one share-card design | Fable | A picture is the least ambiguous hand-off for taste | `frontend-design` | `design/mock.html`, `design/share-card.html` |
| 4 | Terrain classes: the list of terrain types and features the map draws, and the rule that assigns each one from elevation, climate class and forest cover | Fable | The classes are a visual decision, and the thresholds follow from them | `frontend-design` | terrain section in `docs/DESIGN.md` |

- **Acceptance:** every token the renderer needs has a value; every terrain class has a rule a pipeline session can compute without asking; the mock shows the terrain view and one data layer; desktop and phone layouts both specified; the "cities enlarged" disclosure and the inset hexes each have a designed home.
- The mock is a reference, not the app. Session 4.2 matches it; it does not import it.

```
Kickoff: Read docs/PLAN.md §2, §8, §11. Using frontend-design, write docs/DESIGN.md and build one
static mock (design/mock.html) and one share card. End with the tier-tagged hand-off list.
```

**Session 4.1 result (2026-11-28).** Renzo picked direction C, "Screenprint", from three directions drawn on the frozen grid with real figures, and ruled that only gazetted place names are shown ([ADR-0013](decisions/0013-visual-direction-and-place-names.md)). [DESIGN.md](DESIGN.md) holds the design tokens, the map rules by zoom tier, the terrain classes and their rules, the panel's first, second and never, the three layouts, and the four homes of the "cities enlarged" disclosure. `design/mock.html` is the key screen with the terrain view and the Gold layer, on desktop and phone; `design/share-card.html` is the share card; `design/icons.svg` has the 32 icons. The elevation rules were calibrated on the real ETOPO grid. The climate grid's codes and the forest threshold could not be checked against their files, so DESIGN.md §4.4 gives 3.1b five checks to run.

**Carried from session 4.1.** Each goes into that session's readiness pass:

- **3.1b:** terrain is DESIGN.md §4, with its five checks, for the 11,329 land hexes only. A displaced hex is measured over a one-hex footprint at its region's true place, not where it is drawn. Items 8 to 10 of the 3.1b ticket say how each terrain file arrives.
- **3.2:** each badge needs the template of its one-sentence reason (DESIGN.md §5.2), written beside its thresholds. The cyclone layer's breaks (DESIGN.md §2.2) can move once the distribution is known. "Renewable Powerhouse" is a second name and icon for Powerhouse, not a twentieth colour.
- **3.3:** the export writes `terrain` and `feature` as PLAN §7 now defines them, and the four inset hexes' terrain from the table in DESIGN.md §4.3; a list of the twelve cities with region codes, hexes drawn, true area in hexes and factor; the sentence saying where each inset region truly is; the landmass names; and each badge's name, icon id, colour and sentence template. The full list is DESIGN.md §9.
- **4.2:** match `design/mock.html`; do not import it, and do not treat its drawing code as a performance reference: it redraws everything on every frame. The settlement core is a second fill on every hex with people. Zoom tiers, label rules and line widths are DESIGN.md §3. Take screenshots at the mock's three views (`#view=national`, `#view=sydney`, `#view=insets`) for Renzo's comparison. There are three layouts by width (DESIGN.md §8): check the map at 390, 1,024 and 1,440 px, and at the two edges, 899 to 900 px and 1,279 to 1,280 px.
- **5.1 and 5.2:** the Playwright journeys run at a compact viewport (1,024 × 768) as well as desktop and phone. The panel is DESIGN.md §5, the disclosure and inset hexes §6, the share image §7. PLAN §11.1 now defers to them.

### Session 4.2 — Map renderer · Opus · effort high

| # | Task | Model | Why this model | Skills | Output |
|---|---|---|---|---|---|
| 1 | Read the renderer in the open-source EarthCiv fork of Karpathy's map for technique (cached static layer, per-frame overlays); take notes, copy nothing | Opus | Reading for a known pattern | — | notes in HANDOFF.md |
| 2 | Data loading with schema checks; pure modules for scales, hex geometry, hit-testing and URL state | Opus | Pure functions | `tdd` | `src/lib/*` |
| 3 | Canvas map view (PLAN §11.2): terrain, territory and state borders, coast, city banners, icons, pan/zoom/pinch with bounds | Opus | Component implementation against a mock | `frontend-design`, `renzo-code-quality` | `src/components/map/*` |
| 4 | Layer switching, legend with national-median tick, hover and select | Opus | Same | `tdd` | same |
| 5 | Frame-time harness and first performance pass | Opus | Measurement and fixes | `renzo-performance` | `tests/perf/*`, numbers in HANDOFF.md |

- **Acceptance:** frame-time targets in PLAN §13.4 met in the harness; Playwright smoke test (load, pan, zoom, select a tile, switch layer) passes; screenshots at three zoom levels attached for Renzo to compare with the mock.
- **Renzo-only checks:** (a) eyeball the screenshots against `design/mock.html`. If it reads wrong, book a 20-minute Fable fidelity session before Phase 5 rather than building the panel on a base that will change. (b) Pan and pinch the branch build on your own phone.
- **Fallback trigger:** if the frame-time targets are still missed after the cached-layer approach is in place, stop and report. Moving to a WebGL library is a new dependency and needs your yes; it is not a call for the session to make.

**HANDOFF gate, Phase 4 → 5:** renderer on a branch, performance numbers recorded, Renzo's eyeball check done.

---

## 7. Phase 5 — Inspect, compare, receipts, share

All Opus: the design is fixed in `docs/DESIGN.md` and the data in `public/data/`.

### Session 5.1 — Inspect and compare · Opus · effort medium

| # | Task | Model | Why this model | Skills | Output |
|---|---|---|---|---|---|
| 1 | Inspect panel (desktop side panel, phone bottom sheet): stats, yields, national median, percentile | Opus | Component implementation | `tdd`, `frontend-design` | `src/components/panel/*` |
| 2 | "Why this badge" block rendered from the same config the pipeline used | Opus | Single source of truth, no judgment | `tdd` | same |
| 3 | Compare mode and chart; nearest wonders | Opus | Same | `tdd` | same |
| 4 | Search and keyboard navigation | Opus | Same | `renzo-testing` | same |

### Session 5.2 — Receipts and share · Opus · effort medium

| # | Task | Model | Why this model | Skills | Output |
|---|---|---|---|---|---|
| 1 | Data & Sources drawer from `sources.v1.json`; About page with method, caveats and acknowledgement | Opus | Rendering known data | `tdd` | `src/components/sources/*` |
| 2 | Accessible table of all regions; static page and share image per region | Opus | Static generation | `renzo-testing` | `/regions`, `/r/[slug]` |
| 3 | End-to-end tests for the five core journeys (PLAN §13.3) | Opus | Test writing | `renzo-testing` | `tests/e2e/*` |
| 4 | Review before hand-off | Opus | Required gate | `review`, `renzo-security`, `verification-discipline` | findings fixed or listed |

- **Acceptance (5.1 + 5.2):** all five journeys pass in Playwright on desktop and phone viewports; every number in the panel carries its source and year; every badge shows its formula, thresholds and the tile's own values; the sources drawer lists every entry in the manifest; the static build contains one page and one share image per region.

**HANDOFF gate, Phase 5 → 6:** feature-complete on a branch; open findings from `review` listed by severity.

---

## 8. Phase 6 — Audit, performance, deploy, launch kit

### Session 6.1 — Performance and hardening · Opus · effort medium

| # | Task | Model | Why this model | Skills | Output |
|---|---|---|---|---|---|
| 1 | Performance pass to the PLAN §13.4 budgets; Lighthouse as the median of three runs with nothing else driving the browser | Opus | Measurement and fixes | `renzo-performance` | numbers in HANDOFF.md |
| 2 | Architecture pass: propose first, change only what Renzo approves | Opus | Mechanical once approved | `improve-codebase-architecture` | proposal, then changes |
| 3 | Security pass: headers, dependencies, no secrets, no third-party calls at runtime | Opus | Checklist | `renzo-security`, `/audit` | findings fixed |

### Session 6.2 — End-to-end audit · **Fable** · effort high · fresh session

| # | Task | Model | Why this model | Skills | Output |
|---|---|---|---|---|---|
| 1 | Use the site as a stranger arriving from X on a phone, then on desktop: does it read as Australia, is it obvious what to do, is anything misleading | Fable | End-to-end visual and product judgment with fresh eyes | `fable-orchestration` | punch list |
| 2 | Two-axis review of the whole branch against PLAN.md and the standards | Fable orchestrates; the skill's sub-agents do the reading | Judgment on what matters; reading is delegated | `review` | same punch list |
| 3 | Spot-check 15 tiles' numbers against the ABS website | Sonnet subagent, Fable reads the result | Fact-checking is not Fable work | — | table in punch list |

- **Output:** `docs/AUDIT.md`, each finding with severity and a tier tag (*Opus-ready* / *still-needs-Fable* / *Renzo-only*).
- **Acceptance:** no finding of the "misleading" kind left open; every *still-needs-Fable* item resolved in this session, not deferred.

```
Kickoff: Fresh eyes. Read docs/PLAN.md §2 and §13, then use the running app on a phone viewport and
desktop before reading any code. Run the review skill against the branch. Write docs/AUDIT.md with
severity and tier tags. Delegate the numeric spot-check to a Sonnet subagent.
```

### Session 6.3 — Fixes and deploy · Opus · effort medium

| # | Task | Model | Why this model | Skills | Output |
|---|---|---|---|---|---|
| 1 | Fix every *Opus-ready* finding; re-run the full test suite | Opus | Execution | `tdd`, `verification-discipline` | green suite |
| 2 | Deploy wiring: GitHub repo, Vercel project, preview deploy | Opus, each step after Renzo's yes | Mechanical, but each is a one-way door | `renzo-deploy`, `/pre-deploy` | preview URL |
| 3 | Check share previews for the home page and three region pages | Opus | Verification | `verification-discipline` | screenshots |

- **Acceptance:** preview URL passes the Playwright suite; share previews render correctly; Renzo has opened it on his own phone (**Renzo-only**) before production.

### Session 6.4 — Launch kit · Opus · effort low

| # | Task | Model | Why this model | Skills | Output |
|---|---|---|---|---|---|
| 1 | Product profile for OzCiv, then an X thread and a LinkedIn post drawn from the field notes in `DATA_AUDIT.md` | Opus **S** | Drafting from existing material | `marketing` | `docs/launch/*.md` |

Posting is yours. Drafts only; nothing is sent from a session.

---

## 9. `HANDOFF.md` template

Overwrite, never append. Under 150 lines. Older states move to `docs/handoff-archive/`.

```markdown
# HANDOFF — <date> — after session <id>

## State now
<3–6 lines: what exists and works, verified how>

## Frozen artifacts
| File | Hash | Frozen in |

## Next session
<id, model, effort> — kickoff prompt is in docs/PHASES.md §<n>

## Tier-tagged open items
- Opus-ready: …
- Still-needs-Fable: …
- Renzo-only: …

## Gate status
<each acceptance check for the phase: pass / fail / not run, with the evidence>

## Gotchas found this session
<one line each; data quirks go to DATA_AUDIT.md field notes, tooling ones to papercuts>
```

A phase gate is passed only when every acceptance check in that phase is listed under "Gate status" as pass with its evidence, or as an accepted miss with Renzo's name against it.

---

## 10. Skills: used and not used

| Skill | Where |
|---|---|
| `fable-orchestration` | This plan; start and end of every Fable session (2.2, 3.2, 4.1, 6.2) |
| `ship-loop` | The readiness pass before each build session, and the retro after it |
| `grill-with-docs` | 1.0 |
| `writing-for-agents` | 1.1 (project `CLAUDE.md`) |
| `renzo-architecture` | 1.1 |
| `tdd` | Every Opus build session |
| `renzo-code-quality`, `renzo-testing` | Fire on their own in build sessions; named where they carry the task |
| `verification-discipline` | Opus sessions only, before any "done" claim |
| `review` | 3.3, 5.2, 6.2 |
| `renzo-security` | 1.1, 3.3, 5.2, 6.1 |
| `why-when-what` | 3.2, 4.1 |
| `frontend-design` | 4.1, 4.2, 5.1 |
| `renzo-performance` | 4.2, 6.1 |
| `improve-codebase-architecture` | 6.1 |
| `renzo-deploy` | 6.3 |
| `marketing` | 6.4 |
| `checkpoint` | End of every session |

Not used, on purpose:

- `write-a-prd` — PLAN.md is the PRD.
- `grill-me` — superseded here by `grill-with-docs`, which also writes the glossary and ADRs.
- `prd-to-issues` — only worth it if you want GitHub issues per session; this file already is the work breakdown. Optional after 1.1.
- `prompting-standards` — OzCiv has no LLM at runtime.
- `renzo-api-design`, `renzo-database` — no API and no database.
