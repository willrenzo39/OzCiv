# OzCiv — Build Phases

Companion to [PLAN.md](PLAN.md). PLAN says *what* is being built and why; this file says *who builds it, in which session, with which skill, and how we know a step is finished*.

Written 2026-11-28 by the Fable planning session. Tightened the same day in the ship-loop retrofit, after session 1.2. Section references like "PLAN §5" point into PLAN.md.

---

## 1. How the work is routed

Routing follows the `fable-orchestration` skill: **architect + delegate**. Fable makes a judgment call once, writes it down, and never touches it again. Opus does the token-heavy work from that written artifact. The seam between the two is always a file.

| Tier | Used for | Share of work |
|---|---|---|
| **Fable** | Calls where taste or a hard tradeoff decides the outcome: the hex-grid sign-off, scoring calibration, visual direction, the end-to-end audit | 4 short sessions, about 10–15% of tokens |
| **Opus** | Everything with a clear spec: pipeline, ingestion and joins, scaffolding, components, tests, performance, deployment | 17 sessions |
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
| 3 | Metrics, yields and badges from real data | 3.1a to 3.1f, 3.2, 3.3 | **3.2** scoring calibration |
| 4 | Visual direction and the map renderer | 4.1, 4.2 | **4.1** visual direction |
| 5 | Inspect, compare, receipts, share pages | 5.1, 5.2 | — |
| 6 | Audit, performance, deploy, launch kit | 6.1, 6.2, 6.3, 6.4 | **6.2** end-to-end audit |

Order is strict, with two exceptions:

- 4.1 (visual direction) needs only PLAN.md and can run any time after 1.0. It had to finish before terrain is computed (now session 3.1f), because it defines the terrain classes. (Done.)
- 3.1a (ABS core) does not need the frozen grid. It can run once 2.1 is merged, while 2.2 waits.
- 3.2 (scoring calibration) needs 3.1d, the distribution report. 3.1e (per-hex hazards) and 3.1f (terrain) can run before or after 3.2, and must finish before 3.3.

### Readiness (checked 2026-11-28, after the 3.1b readiness pass)

| Session | Type | Blocked by | Readiness |
|---|---|---|---|
| 2.1 Grid generator | AFK, Opus | Nothing | **Opus-ready** |
| 2.2 Grid sign-off | Fable gate | 2.1 merged | **Done** 2026-11-28: 28 km, `grid.v1` frozen ([ADR-0012](decisions/0012-hex-width-and-grid-freeze.md)) |
| 3.1a ABS core | AFK, Opus | 2.1 merged (both sessions change `scripts/uv.lock`) | **Done** 2026-11-28, merged (PR #8) |
| 3.1b Curated lists | AFK, Opus | Nothing | **Done** 2026-11-29: wonders and the loader (PR #11), then the universities (44), the research facilities (23) and the Bunda Cliffs re-pin on `p3/3.1b-two-lists` |
| 3.1c Hazards and facilities, by region | AFK, Opus | Nothing | **Done** 2026-11-29, merged (PR #14): all ten acceptance rows pass in `ozciv audit` |
| 3.1d The distribution report | AFK, Opus | 3.1c merged | **Done** 2026-11-29, merged (PR #15): all six acceptance rows pass in `ozciv audit` |
| 3.1e Per-hex hazards and where points are drawn | AFK, Opus | 3.1c merged | **Done** 2026-11-29, merged (PR #16): all seven acceptance rows pass in `ozciv audit` |
| 3.1f Terrain | AFK, Opus | Renzo's two Köppen grids and the unpacked forest raster | **Opus-ready** once those are in place; 3.1e is merged |
| 4.1 Visual direction | Fable gate | Nothing | **Done** 2026-11-28, merged (PR #9): direction C, [DESIGN.md](DESIGN.md), [ADR-0013](decisions/0013-visual-direction-and-place-names.md) |
| 3.2 Scoring calibration | Fable gate | 3.1d merged | **Done** 2026-11-29 on `p3/3.2-scoring-calibration`: both configs written, [ADR-0014](decisions/0014-scoring-calibration.md). They are frozen when the branch is merged |
| 3.3, phases 5 and 6 | | | Not checked yet. Each gets its readiness pass before it starts |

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
- Terrain, hazards or any metric per hex (3.1e and 3.1f), site artifacts such as `hexes.v1.json` (3.3), and any file under `src/`.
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

- **3.1b:** the grid has 11,329 land hexes, not about 5,550. The four inset hexes are not in `grid.v1.json`, so their terrain comes from each island's own boundary, not from the sea cell they are drawn on. A wonder or facility on land with no hex (nine islands of 200 km² or more, and every smaller one) needs a rule; the nearest hex of its own region is the obvious one. (Done in the readiness pass of 2026-11-28: 3.1e, ruling 3. The inset hexes' terrain is set by hand in DESIGN.md §4.3.)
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
- Facilities, hazards, terrain and anything per hex (3.1c to 3.1f).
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

### Sessions 3.1b to 3.1f — what changed in the readiness pass

The plan had one session, 3.1b, for facilities, hazards, curated lists, terrain and the report. The readiness pass of 2026-11-28 split it into five, because an independent read as the builder found it to be more than one session's work. Each is one ticket.

| Session | What | Waits for |
|---|---|---|
| 3.1b | Curated lists | Nothing |
| 3.1c | Hazards and facilities, by region | 3.1b |
| 3.1d | The distribution report | 3.1c |
| 3.1e | Per-hex hazards, and the hex each point is drawn on | 3.1c |
| 3.1f | Terrain | 3.1e, and three files from Renzo |

Session 3.2 needs 3.1d. Session 3.3 needs 3.1e, 3.1f and 3.2.

In these five tickets, "measured" means read on 2026-11-28 from the live source with the honest client, in memory, with nothing saved. Three arguments mean the same thing wherever they appear:

- `regions`: a GeoDataFrame of the 340 regions in EPSG:9473, with the columns `sa3_code` and `geometry`. It is the `a1-sa3-boundaries` parse, kept where `has_geometry` is true and projected.
- `grid`: the document that `ozciv.grid.gridfile.load` returns for `data/frozen/grid.v1.json`. A hex id is an index into its `hexes` arrays. The lattice origin in metres is `landmask.origin(i, j, w)` with the document's `origin` and `hex_width_m`. A land hex has `kind` 0.
- `tables`: the parsed table of each source, by source id.

Every distance and area is measured in EPSG:9473. As in 3.1a, ruling 11, `pytest` uses made-up inputs only, and every check against real files runs inside `ozciv audit`, which exits 1 if one fails. The one exception is 3.1b, whose tests also read the committed curated lists, which every clone has. Each expected value in an acceptance table was measured in the readiness pass by a separate script, or is a fact from outside the data, so none comes from the code under test. A source can change between the pass and the build: if a check misses by a little and the source's own date has moved, say so in `HANDOFF.md` and do not loosen the check.

### Session 3.1b — Curated lists · Opus · effort low

| # | Task | Model | Why this model | Skills | Output |
|---|---|---|---|---|---|
| 1 | The wonders list | Opus **S** | Careful transcription with citations | `verification-discipline` | `data/curated/wonders.csv` |
| 2 | The universities list | Opus **S** | Same | `verification-discipline` | `data/curated/universities.csv` |
| 3 | The research facilities list | Opus **S** | Same | `verification-discipline` | `data/curated/research_facilities.csv` |
| 4 | A loader that checks the three files, with tests | Opus | Small module | `tdd` | `scripts/ozciv/curated.py`, `scripts/tests/test_curated.py` |

- **Type:** AFK
- **Blocked by:** nothing.
- **Branch:** `p3/3.1b-curated-lists`, from `main`.
- **Readiness:** Opus-ready. Checked against the ship-loop checklist on 2026-11-28. Part done on 2026-11-29: see "Second part" at the end of this ticket.

**User stories**

- As session 3.1c, I can load three lists of points whose columns are already checked.
- As a visitor, I can follow any wonder, campus or research facility back to a page that shows where it is.

**Out of scope**

- Matching a point to a region, and any metric (3.1c).
- A wonder's one-line description. It is public copy, so Fable writes it in the 5.1 readiness pass.
- Adding or removing a wonder, and adding a research facility.
- Any new dependency.

**Rulings**

1. **Files.** Three CSVs in `data/curated/`, UTF-8, sorted by `id`. An `id` is the name in lower case, with every run of characters other than a to z and 0 to 9 turned into one hyphen, and no hyphen at either end: "Three Sisters (Blue Mountains)" becomes `three-sisters-blue-mountains`, and "K'gari" becomes `k-gari`. `read_on` is the date the row's pages were read.

   | File | Columns |
   |---|---|
   | `wonders.csv` | `id`, `name`, `kind` (`natural` or `built`), `state`, `at_sea`, `lon`, `lat`, `wikidata_id`, `source_url`, `name_source_url`, `name_source_kind`, `read_on` |
   | `universities.csv` | `id`, `name`, `go8`, `lon`, `lat`, `wikidata_id`, `source_url`, `read_on` |
   | `research_facilities.csv` | `id`, `name`, `operator`, `kind` (`reactor`, `synchrotron`, `supercomputer`, `observatory` or `laboratory`), `lon`, `lat`, `wikidata_id`, `coordinates_from` (`facility` or `locality`), `source_url`, `read_on` |

2. **Coordinates come from Wikidata, read by script.** Read `https://www.wikidata.org/wiki/Special:EntityData/<id>.json` with the honest client (`ozciv.fetch.USER_AGENT`) from a scratch script. Take the item's coordinate location (property P625): the preferred-rank value, or else the first. Round to five decimals. Never type a coordinate by hand and never use a geocoding service. Pin each Wikidata id by hand, after reading the item: never take the first search result by its label. `source_url` for a wonder is the item's page, `https://www.wikidata.org/wiki/<id>`.
3. **Wonders.** Exactly the 40 below, with `name` exactly as written here, which is how PLAN §10 writes them. The name never changes in this session. "Pin" says which item is meant where the name alone could mean several. Where it is blank, pin the item for the place or structure itself. `state` is copied from this table. `at_sea` is `true` for the two reefs and `false` for the rest. If a pinned item has no coordinate, use the stand-in the table names; if it names none, stop and list the wonder in `HANDOFF.md`. A row that uses a stand-in carries the stand-in's id in `wikidata_id` and the stand-in's page in `source_url`.

   | Name | Kind | State | Pin |
   |---|---|---|---|
   | Great Barrier Reef | natural | QLD | Q7343 (confirmed in session 1.2). At sea |
   | Uluru | natural | NT | Q33910 (confirmed in session 1.2) |
   | Kata Tjuta | natural | NT | The rock formation |
   | Daintree Rainforest | natural | QLD | The rainforest, not the national park or the village |
   | Ningaloo Reef | natural | WA | The reef. At sea |
   | Cradle Mountain | natural | TAS | The mountain |
   | Kakadu | natural | NT | Kakadu National Park |
   | Twelve Apostles | natural | VIC | The rock stacks on the Victorian coast |
   | Three Sisters (Blue Mountains) | natural | NSW | The rock formation at Katoomba |
   | K'gari | natural | QLD | The island |
   | Shark Bay | natural | WA | The bay in Western Australia |
   | Purnululu | natural | WA | Purnululu National Park |
   | Kati Thanda–Lake Eyre | natural | SA | The lake |
   | Wilpena Pound (Ikara) | natural | SA | The landform |
   | The Pinnacles | natural | WA | The Pinnacles of Nambung National Park |
   | Mount Kosciuszko | natural | NSW | The mountain |
   | Karijini | natural | WA | Karijini National Park |
   | Nitmiluk Gorge | natural | NT | The gorge. Stand-in: Nitmiluk National Park |
   | Kings Canyon | natural | NT | The canyon in Watarrka National Park |
   | Whitehaven Beach | natural | QLD | |
   | Wineglass Bay | natural | TAS | |
   | Horizontal Falls | natural | WA | |
   | Bunda Cliffs (Nullarbor) | natural | SA | The Head of the Bight, Q5689386, where the cliffs begin (ruled 2026-11-29). The cliffs' own item, Q4997480, puts its point 41.4 km out to sea. Measured: the Head of the Bight is at (131.159, −31.4936), 3.05 km off Eyre Peninsula and South West (40601), which is the nearest region to either point |
   | Karlu Karlu (Devils Marbles) | natural | NT | The conservation reserve or the rocks |
   | Bay of Fires | natural | TAS | |
   | Franklin–Gordon Wild Rivers | natural | TAS | The national park |
   | Sydney Opera House | built | NSW | |
   | Sydney Harbour Bridge | built | NSW | |
   | Melbourne Cricket Ground | built | VIC | |
   | Parliament House | built | ACT | The present Parliament House in Canberra, not Old Parliament House |
   | Royal Exhibition Building | built | VIC | |
   | Port Arthur | built | TAS | The historic site in Tasmania |
   | Fremantle Prison | built | WA | |
   | Budj Bim eel traps | built | VIC | Q85749368, "Budj Bim heritage areas" (ruled 2026-11-29): the traps are in the heritage areas. Not the volcano, Q260465, about 2 km away. Both points are in Warrnambool (21704) |
   | Brewarrina fish traps | built | NSW | The Brewarrina Aboriginal Fish Traps |
   | Murujuga rock art | built | WA | Murujuga, the Burrup Peninsula. Stand-in: Murujuga National Park |
   | Snowy Mountains Scheme | built | NSW | The scheme. Stand-in: Lake Eucumbene |
   | Parkes radio telescope | built | NSW | Parkes Observatory |
   | Kalgoorlie Super Pit | built | WA | The Fimiston Open Pit |
   | MONA | built | TAS | The Museum of Old and New Art |

4. **Names with official standing (ADR-0013).** Eleven of the names are traditional or dual names: Uluru, Kata Tjuta, K'gari, Purnululu, Kati Thanda–Lake Eyre, Wilpena Pound (Ikara), Karijini, Nitmiluk Gorge, Karlu Karlu (Devils Marbles), Murujuga rock art and Budj Bim eel traps. For each, `name_source_url` links to a page that shows the name's standing, and `name_source_kind` says which sort of page it is. Prefer `gazetteer`: the place's entry in the state or territory's place names register or in the Composite Gazetteer of Australia. If the honest client cannot read those, use `agency`: a page on a `.gov.au` address, or the UNESCO World Heritage list, where the body that manages the place uses the name as its official name. Both columns are empty for the other 29. A name with no such page keeps its row with both columns empty. List in `HANDOFF.md` every one of the eleven that did not get a `gazetteer` link: checking those in a browser stays an open chore.
5. **Universities.** One row for each provider that TEQSA's National Register lists in the category "Australian University" on the day it is read. `name` is the register's name and `source_url` is the provider's register entry. `go8` is `true` for the eight members named on the Group of Eight's own members page, and `false` for the rest. Coordinates are those of the university's own Wikidata item. If that item has no coordinate, use the item named as its headquarters location (property P159); if there is none, the item named as its location (property P276); if there is none, stop and list it. `wikidata_id` stays the university's own item. Write the number of providers and the date into `HANDOFF.md`.
   Read on 2026-11-29, from the pages Renzo saved (ruling 7):
   - **44 providers.** The register's summary table says 44, and the five saved results pages hold 44 distinct providers. Each links to its entry, at `https://www.teqsa.gov.au/provider/<slug>`, which is the row's `source_url`.
   - **Where the list is.** A results page holds two lists. The providers come first; the courses begin at the second "Showing". Read providers from the first list only. Results page 2 was saved twice, and the folder also holds the home page and the register's front page, which have no list.
   - **`name`** is the register's provider name, without a closing "(formerly …)" and without a final "Limited" or "Ltd": "Avondale University Limited (formerly Avondale University College Limited)" becomes "Avondale University", and "Torrens University Australia Ltd" becomes "Torrens University Australia". The trading name is not used: one provider has none and two list several.
   - **The Group of Eight.** Its members page names eight, and each is a register name word for word once the register's name is cleaned as above: Adelaide University, Australian National University, Monash University, The University of Melbourne, The University of Queensland, The University of Sydney, The University of Western Australia and University of New South Wales.
   - **Adelaide.** The register still lists The University of Adelaide and the University of South Australia beside Adelaide University, which replaced them. All three get a row, because the list follows the register. Session 3.2 decides whether all three count.
   - **Australian University of Theology** (Q4824013) has no coordinate and no headquarters location. Its location is Sydney (Q3130), at (151.21, −33.86778), in Sydney Inner City (11703). Ruled on 2026-11-29, after the second part stopped on it. It teaches through affiliated colleges, so session 3.2 decides whether it counts.
6. **Research facilities.** The 23 below, and no others. `name`, `operator` and `kind` are copied from the table's Facility, Operator and Kind cells, word for word. `source_url` is the operator's own page for the facility. Leave out any that its operator's page does not show as open, and list it in `HANDOFF.md`. Coordinates are those of the facility's own Wikidata item, with `coordinates_from` set to `facility`. If the facility has no item, or its item has no coordinate, use the Wikidata item of the suburb or locality in the address on the operator's page, put that item's id in `wikidata_id`, and set `coordinates_from` to `locality`. Session 3.2 reviews the list.
   Ruled on 2026-11-29, after the second part stopped on two rows:
   - **A locality with no item of its own** uses the suburb it is part of. CSIRO's Lindfield site gives its address as West Lindfield, which has only a disambiguation page. It uses Lindfield (Q6552459), at (151.171, −33.7767), in Ku-ring-gai (12103).
   - **An operator with two pages for one row** cites the page for its laboratories. CSIRO has two Werribee pages. The row cites the Sneydes Road page, `https://www.csiro.au/en/about/locations/state-locations/VIC/Werribee-Sneydes-Road`, and uses Werribee (Q2563357), at (144.664, −37.9), in Wyndham (21305).

   | Operator | Facility | Kind |
   |---|---|---|
   | ANSTO | The OPAL reactor, Lucas Heights | `reactor` |
   | ANSTO | The Australian Synchrotron, Clayton | `synchrotron` |
   | Pawsey | The Pawsey Supercomputing Research Centre, Perth | `supercomputer` |
   | The Australian National University | The National Computational Infrastructure, Canberra | `supercomputer` |
   | CSIRO | Parkes Observatory (Murriyang) | `observatory` |
   | CSIRO | The Australia Telescope Compact Array, Narrabri | `observatory` |
   | CSIRO | Inyarrimanha Ilgari Bundara, the Murchison Radio-astronomy Observatory | `observatory` |
   | The Australian National University | Siding Spring Observatory | `observatory` |
   | The Australian National University | Mount Stromlo Observatory | `observatory` |
   | CSIRO | The Canberra Deep Space Communication Complex, Tidbinbilla | `observatory` |
   | The Australian Institute of Marine Science | Cape Cleveland, near Townsville | `laboratory` |
   | CSIRO | Black Mountain, Canberra | `laboratory` |
   | CSIRO | Clayton, Melbourne | `laboratory` |
   | CSIRO | The Australian Centre for Disease Preparedness, Geelong | `laboratory` |
   | CSIRO | The Marine Laboratories, Hobart | `laboratory` |
   | CSIRO | Marsfield, Sydney | `laboratory` |
   | CSIRO | Lindfield, Sydney | `laboratory` |
   | CSIRO | The Waite Campus, Adelaide | `laboratory` |
   | CSIRO | Kensington, Perth | `laboratory` |
   | CSIRO | Pullenvale, Brisbane | `laboratory` |
   | CSIRO | St Lucia, Brisbane | `laboratory` |
   | CSIRO | The Energy Centre, Newcastle | `laboratory` |
   | CSIRO | Werribee | `laboratory` |

   The list was written from memory in the readiness pass, which is why each row must be confirmed.
7. **If a site refuses the honest client.** Do not change the client name, and do not fetch the page some other way from a script. ADR-0010 names the route: a one-off read by hand. Three sites refuse (confirmed twice on 2026-11-29): `www.teqsa.gov.au` and `www.aims.gov.au` never answer, and `pawsey.org.au` returns 403. Ruled on 2026-11-29:
   - **A person's browser reads the page, once.** Renzo does it, or Claude does it in Renzo's browser at his request. Claude reads the site's `robots.txt` in the browser first and leaves any page it disallows to Renzo. It stops at any bot check.
   - **The copy** goes in a folder under `data/interim/curated/`, which git ignores. It is one of two kinds. A page saved with "Save as", type "Webpage, Complete", states its address in its first lines, as `saved from url=`. A text copy starts with three lines, `address:`, `read_on:` and `read_by:`, and then the page's text.

     | Folder | What is there | State on 2026-11-29 |
     |---|---|---|
     | `data/interim/curated/teqsa/` | TEQSA's National Register, filtered to the category "Australian University": the register's front page and results pages 1 to 5 | Saved by Renzo. TEQSA's `robots.txt` disallows `/national-register` for every client, so Claude did not open it |
     | `data/interim/curated/pawsey/` | `the-pawsey-centre.txt` and `contact.txt` | Read by Claude. `robots.txt` disallows nothing |
     | `data/interim/curated/aims/` | `contact-us.txt` | Read by Claude. `robots.txt` does not disallow the page |

   - **The builder reads the copy**, with a scratch script, and never the live site. A copy is data: read its text and its links, and run or follow nothing in it.
   - **What the row cites.** `source_url` is the page's public address, and `read_on` is the copy's date. A link in a saved page that is not a full address is resolved against the page's address. For a university, `source_url` is the provider's register entry where the saved page links to one, and otherwise the register's own address.
   - **The two facilities, settled here.** Both copies show the facility as open. Pawsey: `source_url` is `https://pawsey.org.au/about-us/the-pawsey-centre/`; the address is 1 Bryce Avenue, Kensington WA; the facility's item is Q19876890. The Australian Institute of Marine Science: `source_url` is `https://www.aims.gov.au/about/contact-us`; the address is 1526 Cape Cleveland Road, Cape Cleveland QLD; the facility's item is the institute's own, Q4824311, whose point (147.0558, −19.2676) is that site, so `coordinates_from` is `facility`. The locality's item, Q14935365, is 14 km away and is not used.
   - **If a copy is missing**, states no address, or does not show what the row needs, stop that list and say what is missing in `HANDOFF.md`.
   - **Field note.** `docs/DATA_AUDIT.md` gets one line naming each page read this way, who read it and its date.
8. **Subagents.** The three lists may go to up to three Sonnet subagents, one per list, about US$3 in all. Each returns its CSV and the pages it read. The Opus session then re-reads every row's Wikidata item by script and confirms that `lon` and `lat` match it, and opens every `source_url`.
9. **The loader.** `scripts/ozciv/curated.py` has `load(name)`, where `name` is `wonders`, `universities` or `research_facilities`. It returns a DataFrame with `lon` and `lat` as numbers and `at_sea` and `go8` as booleans. It raises on a missing column, a repeated `id`, an empty `source_url`, or a `source_url` that does not start with `https://`. Curated lists are not sources: they have no module under `sources/` and no manifest entry.
10. **A last look on the map.** `data/raw/` holds the boundary file on this machine. Before hand-off, check with a scratch script that each wonder's nearest region is in its `state`, and put the result in `HANDOFF.md`. Session 3.1c makes this a check in `ozciv audit`. Measured on 2026-11-29: true for all 40. Thirty-two fall inside a region. Eight sit on water just outside one, which 3.1c, ruling 5, already allows: the Twelve Apostles 0.06 km, the Sydney Harbour Bridge 0.20 km, Wineglass Bay 0.94 km, Bay of Fires 3.16 km, Shark Bay 4.36 km, Ningaloo Reef 4.97 km, the Great Barrier Reef 24.5 km, and the Bunda Cliffs' own item 41.4 km (see the pin in ruling 3).

**Finish line**

```
uv sync --project scripts --locked
uv run --project scripts pytest scripts/tests
npm run format:check
```

Then session rule 5 applies, and the test suite runs once more in a fresh clone.

**Acceptance.** These run in `pytest` on the committed files, which need no raw data.

| # | Check | Expected | Fails when |
|---|---|---|---|
| 1 | Wonders are the 40 of ruling 3 | The 40 names, `kind` and `state` of the table, each once; exactly two `at_sea` | A wonder is renamed, dropped or added |
| 2 | Wonders are in Australia | Every `lon` from 112 to 154 and every `lat` from −44 to −10 | Longitude and latitude are swapped; Kings Canyon is California's |
| 3 | Names with standing | `name_source_url` is empty for the 29 other names; where it is set, `name_source_kind` is `gazetteer` or `agency` | A link is put on the wrong row |
| 4 | Universities | 44 rows, the number in the register's summary table on 2026-11-29; exactly eight `go8`, and Adelaide University is one of them; no `name` ends in "Limited", "Ltd" or ")"; every `lon` from 113 to 154 and every `lat` from −44 to −12 | A defunct college is listed; a university takes an overseas campus |
| 5 | Research facilities | 23 rows: the 23 names of ruling 6, each once; `coordinates_from` is `facility` or `locality` | A facility is added or dropped |
| 6 | Every row cites its source | `source_url` starts with `https://` in all three files; every `id` is unique | A row has no citation |
| 7 | The Bunda Cliffs are pinned at the Head of the Bight | The row's `wikidata_id` is `Q5689386`, `lon` is 131.159 and `lat` is −31.4936 | The escarpment's own point, 41 km out to sea, is kept |

**Second part (ruled 2026-11-29).** The first session built the wonders list and the loader (PR #11) and stopped the other two lists under ruling 7, as the ticket told it to. One short session finishes the ticket.

- **Type:** AFK, Opus, effort low.
- **Blocked by:** nothing. The three browser copies are in `data/interim/curated/` on Renzo's machine (ruling 7).
- **Branch:** `p3/3.1b-two-lists`, from `main`.
- **Tasks:**
  1. `data/curated/universities.csv`, by ruling 5, from the saved register.
  2. `data/curated/research_facilities.csv`, by ruling 6. The first session found that the other 21 operators' pages accept the honest client, and listed the Wikidata items it found, not yet read in full, in `docs/handoff-archive/2026-11-29-after-3.1b.md`.
  3. The Bunda Cliffs row of `wonders.csv`, re-read by script from `Q5689386` (ruling 3).
  4. In `scripts/tests/test_curated.py`, checks 4 and 5 no longer skip when a file is absent, and check 7 is added.
- **Finish line and acceptance:** as above, with all seven checks passing and none skipped.

### Session 3.1c — Hazards and facilities, by region · Opus · effort medium

| # | Task | Model | Why this model | Skills | Output |
|---|---|---|---|---|---|
| 1 | Six source modules: mines, power stations, cyclone tracks, disaster declarations, the 2019–20 fire extent, agricultural value | Opus | Ingestion | `tdd` | `scripts/ozciv/sources/b*.py`, `scripts/ozciv/fetch.py`, manifest entries |
| 2 | Per-region metrics from them and from the curated lists, and each point matched to its region | Opus | Joins on true geography | `tdd` | `scripts/ozciv/places.py` |
| 3 | Audit tables and real-data checks | Opus | Mechanical | `verification-discipline` | `scripts/ozciv/audit.py`, `DATA_AUDIT.md` |

- **Type:** AFK
- **Blocked by:** 3.1b merged. It does not wait for Renzo's terrain files.
- **Branch:** `p3/3.1c-hazards-facilities`, from `main`.
- **Readiness:** Opus-ready once 3.1b is merged. Checked against the ship-loop checklist on 2026-11-28.

**User stories**

- As session 3.1d, I can report every metric the yields, badges and traits use.
- As a visitor, I can trust the hazard labels: a cyclone count counts cyclones, and "Black Summer" does not include the Top End's yearly burning.
- As session 3.1e, I get every facility and wonder with its region already decided.

**Out of scope**

- The distribution report and `reports/region_metrics.csv` (3.1d).
- Anything per hex: the per-hex cyclone and fire values, the hex a point is drawn on (3.1e), and terrain (3.1f).
- Yields, deciles, badges and traits (3.2 and 3.3).
- Writing `public/data/`, a region's nearest wonders, and Receipts entries for the curated lists (3.3).
- Fire hotspots (C2) and drought (C1). Both are cut.
- Any new dependency, and any new top-level `ozciv` command. `pyarrow` is approved if a cache is wanted.

**Rulings where PLAN is silent or superseded**

1. **Sources.** One module per source in `scripts/ozciv/sources/`, each a `Source`, registered in `SOURCES`. `key` names the column the audit profiles as the source's code; in a table of tracks, events or SA2 rows it repeats. These sources are not keyed by region, so add one class attribute to `Source`, `region_keyed`, `True` by default and `False` for these six.

   | Source id | Download | `key` | Measured |
   |---|---|---|---|
   | `b1-operating-mines` | The GeoJSON query in PLAN §6.2, row B1 | `objectid` | 347 points. Fields `name`, `state`, `status` (always "Operating mine"), `commodity_group` (18 values) |
   | `b2-power-stations` | `https://services.ga.gov.au/gis/rest/services/Electricity_Infrastructure/MapServer/1/query?where=1=1&outFields=*&outSR=4326&f=geojson` | `objectid` | 430 points. Fields used: `feature_name`, `status`, `primary_fuel_type`, `primary_fuel_type_descriptor`, `generation_capacity_mw`, `state`, `attribute_source_date` |
   | `b6-cyclone-tracks` | The two IBTrACS "lines" zips in PLAN §6.2 and §6.9 (South Pacific 5.3 MB, South Indian 11.0 MB) | `SID` | Each row is one track segment with the attributes of its fix. Fields used: `SID`, `ISO_TIME`, `TRACK_TYPE`, `BOM_WIND`, `WMO_WIND`, `USA_WIND` |
   | `b7-disaster-declarations` | The one CSV resource of the data.gov.au package `drfa-activation-history-by-lga` (ruling 2) | `agrn` | 2,475 rows. Columns used: `Location_Type` (`LGA` 2,305, `SAL` 170), `Location_code`, `agrn` (378 events), `hazard_type`, `disaster_start_date` |
   | `b8-fire-extent-2019-20` | `https://services1.arcgis.com/gtRkYQyUQLMTM1uS/arcgis/rest/services/NIAFED_v20200623/FeatureServer/0/query?where=1=1&outFields=*&outSR=4326&maxAllowableOffset=0.01&f=geojson` | `FID` | One multipolygon of 24,559 parts, 13.8 MB, with the properties `FID`, `Id`, `Shape__Area` and `Shape__Length`. An offset of 0.005 gives the same shares to three decimals, so 0.01 is fine enough |
   | `b10-agricultural-value` | The workbook in PLAN §6.2, row B10 | `region_code` | Sheet "Table 1", header on the seventh row. Region codes have 1, 3 or 9 digits |

2. **A file whose name changes.** The declarations CSV carries a date in its name. Add one optional field to `Download`, `ckan_package`. When it is set, `url` holds `https://data.gov.au/data/api/3/action/package_show?id=<package>`; `ozciv.fetch` reads that, takes the one resource whose format is CSV, downloads it to the fixed filename, and records the resource's own address in the manifest. No CSV resource, or more than one, is an error. Source modules still never touch the network.
3. **The audit's tables.** In the Sources table a source that is not keyed by region fills every column as now, over all its rows, except "Rows kept", "Regions matched" and "Codes outside the 340", which show a dash. The Joins table keeps its five columns and gains one row for each of the six sources and each of the three curated lists. "Left rows" is the rows read; for agricultural value it is the SA2 totals, 1,111 of the 25,053 rows read, so that the matched and the unmatched add up to it (ruled on 2026-11-29, after the build found the two definitions could not both hold). "Matched" is the rows used and "Unmatched" the rows not used: for a list of points, those given a region and those not; for the cyclone tracks, the segments at cyclone strength that were kept and the segments dropped; for the declarations, the council rows whose code is in an edition and the rest; for the fire extent, the one polygon; for agricultural value, the SA2 totals with a number and those withheld. The last column gives the reason for every row not used. It names them when there are 20 or fewer, and otherwise gives a count for each reason (repeated in both files, before 1980, a "spur" track, no wind value, under 34 knots; a suburb row, a code in no edition; withheld). For the fire extent it gives the area kept south of 20°S and the area cut.
4. **One module.** `scripts/ozciv/places.py` holds the arithmetic, behind two functions that `ozciv audit` calls.
   - `points(tables, regions)` returns one row per facility and wonder: `id`, `kind` (`mine`, `power_station`, `campus`, `research_facility`, `wonder`), `name`, `lon`, `lat`, `region` (the SA3 code), `outside_km`, `group`, `mw` and `at_sea`. `id` is `mine-<objectid>` or `power-<objectid>`, and the curated list's `id` for the rest. `group` is a mine's commodity group or a power station's fuel, and empty otherwise. `mw` is set for power stations only. Power stations that are not operational get no row.
   - `place_metrics(tables, regions)` returns one row for each of the 340 regions: `sa3_code`, one column per metric id below, and `flag_<id>` for each. It has no `state` or `in_capital_city`; those stay in `metrics.region_metrics`. It gives the bridge the mesh blocks it already has, `mesh_blocks=tables["a3-mesh-blocks"]`, so they are not parsed a second time.

   Here `tables` also holds the three curated lists, from `curated.load`, under `wonders`, `universities` and `research_facilities`.
5. **Which region a point belongs to.** The region whose true polygon contains it. A point inside no polygon goes to the nearest polygon, and `outside_km` records how far away it is. A facility more than 5 km outside keeps its row with an empty `region`, is not counted, and is listed in the Joins table. A wonder is always attached, at any distance. Measured: all 347 mines and all 412 operational power stations fall inside a region, so expect none outside. Measured for the wonders on 2026-11-29: 32 fall inside a region, and of the 38 that are not `at_sea` the farthest outside is Shark Bay, 4.36 km (3.1b, ruling 10, lists all eight).
6. **Mines.** `mines` counts them. `mines_<group>` counts them by group, from the exact `commodity_group` value. A value not in this table fails the audit: `ozciv audit` stops with exit 1 and a message naming the value and this ruling, and writes nothing. The same holds for a fuel type in ruling 7 and a hazard word in ruling 9 (confirmed on 2026-11-29).

   | Group | `commodity_group` values | Measured |
   |---|---|---|
   | `coal` | "Coal" | 99 |
   | `gold` | "Precious metals - Au, Ag" | 96 |
   | `iron_ore` | "Iron ore" | 60 |
   | `base_metals` | "Base metals - Cu (Zn, Pb, Mo, Ag, Au)", "Base metals - Zn, Pb (Cu, Ag)", "Base metals - Cu, Au, U, Ag" | 34 |
   | `mineral_sands` | "Heavy mineral sands - Ti, Zr", "Heavy mineral sands - Ti, Zr, REE" | 13 |
   | `bauxite` | "Bauxite" | 9 |
   | `battery_minerals` | "Battery/alloy metals - Li, Ta", "Battery/alloy metals - Ni (Co, Cu, PGE, Sc)" | 8 |
   | `other` | "High-purity elements - Al, Si", "Fertiliser elements - P,K", "Magnesium", "Tin, Tungsten", "Manganese", "Uranium", "Rare earth elements" | 28 |

7. **Power stations.** Keep the stations whose `status` is "Operational": 412 of 430. That drops 10 decommissioned, 5 non-operational and 3 under construction, and replaces the earlier ruling that dropped only the decommissioned ones. A station with no capacity (21 of the 412) still counts as a station and adds 0 MW. The record's date is `attribute_source_date`, because `feature_source_date` is mostly empty. The fuel comes from `primary_fuel_type` and, for "Fossil", from the start of `primary_fuel_type_descriptor`. A `primary_fuel_type` not in this table fails the audit.

   | Fuel | Rule | Measured, operational MW |
   |---|---|---|
   | `coal` | "Fossil", descriptor starts with "Coal" | The three fossil fuels together: 47,196.0 |
   | `gas` | "Fossil", descriptor starts with "Natural Gas" | |
   | `other_fossil` | Any other "Fossil", including the one with no descriptor | |
   | `hydro` | "Water" | 8,487.3 |
   | `wind` | "Wind", and "Wind/solar" (one station, King Island, 8.6 MW) | 7,373.5 |
   | `solar` | "Solar" | 7,300.7 |
   | `biomass` | "Biomass Or Waste" | 685.6 |
   | `other` | No fuel type (one station, with no capacity) | 0.0 |

8. **Cyclones.** Read both files and drop rows that repeat the same `SID`, `ISO_TIME` and `TRACK_TYPE`: a storm that crosses basins is in both files. Keep fixes on or after 1 January 1980. Drop rows whose `TRACK_TYPE` starts with "spur". A segment's wind is `BOM_WIND`, or else `WMO_WIND`, or else `USA_WIND`, in knots. A segment is **at cyclone strength** when its wind is 34 knots or more. A segment with no wind value does not count. `cyclones_100km` is the number of distinct `SID` with at least one segment at cyclone strength that passes within 100 km of the region's polygon. This replaces "whose track passes within 100 km": most of a track is a tropical low before or after the cyclone. Measured: counting every segment gives Alice Springs 28 storms and Darwin City 28; at cyclone strength they have 3 and 7. Only 0.7% of the segments near Australia have no wind value (four storms). `USA_WIND` is a one-minute mean and reads a little higher than the Bureau's ten-minute mean; that is accepted, and the field note says so. The period shown is January 1980 to the month of the newest fix in the files. The cyclone-strength segments are needed again in 3.1e, so keep the step that selects them as its own function, `places.cyclone_segments(tables)`.
9. **Disaster declarations.** Keep the rows whose `Location_Type` is `LGA`. An event is one `agrn`. Match each `Location_code` against the council editions from 2025 back to 2021 and use the newest edition that contains it; log any code that matches none (measured: 442 codes match 2025, one matches 2024, none is left over). For an event and a region, add up the people the region shares with each of the event's councils (`bridge.weights("lga", edition)`), and divide by the region's people: everyone in the region's mesh blocks, which is the same number in every edition. The event counts for the region when that share is 0.25 or more. `declared_disasters` is the number of events that count. An event's hazards are the words in `hazard_type`, split on ", ", over all its council rows. Map them: "Flood" and "Rainfall" to `flood`; "Storm", "Storm surge" and "Tornado" to `storm`; "Bushfire" to `bushfire`; "Cyclone", "Low/tropical low" and "Tropical low" to `cyclone`; "Earthquake" and an empty value to `other`. `declared_<hazard>` counts the events with that hazard, so an event with two hazards is in both counts and once in `declared_disasters`. A word not in this list fails the audit. The period shown is the first to the last `disaster_start_date`.
10. **The 2019–20 fire extent.** Before projecting, cut the polygon to the part south of latitude 20°S, then repair it with `buffer(0)`. `black_summer_share` is the area of the region's polygon that the cut extent covers, divided by the polygon's area. Measured: the national extent covers 409,537 km², and 280,664 km² of that is north of 20°S. The Northern Territory has about 112,000 km² of it and New South Wales about 57,000. The northern part is the yearly dry-season burning of the tropical savanna, not Black Summer. Uncut, four of the 28 regions at 20% or more would be in the Top End and Cape York (Daly – Tiwi – West Arnhem at 0.48). Each two-degree band of latitude between 28°S and 20°S holds under 9,000 km² of burnt land; the next two bands north hold 15,000 and 62,000. So the cut sits at the data's own step. The metric's label is "Share of land burnt, July 2019 to June 2020, south of 20°S". The limit is one constant, `FIRE_NORTH_LIMIT = -20.0`. The cut extent is needed again in 3.1e, so keep the step that makes it as its own function, `places.fire_extent(tables)`.
11. **Coastal.** Take the union of the 340 regions' polygons. Its **outer edge** is the exterior ring of each polygon of that union. A region is `coastal` when its polygon lies within 1 km of the outer edge. Measured: 186 regions, 94 of them in capital cities. The union has 6,625 polygons and no holes. Use a spatial index: a plain distance to the whole edge did not finish in five minutes, and an index of the edge cut into pieces took twelve seconds.
12. **Agricultural value.** Use the rows whose `Commodity description` is "Total agriculture" and whose region code has nine digits. Those are SA2s of the 2021 edition (measured: all 1,111 are in the 2021 list), and the region is the first five digits. `agricultural_value_2020_21` is the sum of `Gross value ($)` over the region's SA2s that have a number; "np" is skipped. Every value is flagged `aggregated_from_sa2`. A region is missing, flagged `not_published`, when it has no SA2 in the table or when all of its SA2s are "np" (measured: one such region, Belmont – Victoria Park).
13. **Zeros and missing values.** A count is a true zero when nothing is there: `mines`, `power_stations`, `generation_mw`, `campuses`, `research_facilities`, `wonders`, `cyclones_100km`, `black_summer_share` and the declaration counts. `renewable_share` is missing where `generation_mw` is 0, with the flag `not_applicable` (added to PLAN §7 and the glossary in the readiness pass).

**Metric definitions.** There are 33.

| Id | Definition | Source |
|---|---|---|
| `mines`, and `mines_<group>` for the eight groups of ruling 6 | Operating mines inside the region | B1 |
| `power_stations` | Operational power stations inside the region | B2 |
| `generation_mw`, and `generation_mw_<fuel>` for the eight fuels of ruling 7 | Their installed capacity in MW | B2 |
| `renewable_share` | (`hydro` + `wind` + `solar`) ÷ `generation_mw` | B2 |
| `cyclones_100km` | Storms since 1980 that passed within 100 km of the region at cyclone strength (ruling 8) | B6 |
| `declared_disasters`, `declared_flood`, `declared_storm`, `declared_bushfire`, `declared_cyclone`, `declared_other` | Declared disasters that count for the region, and by hazard (ruling 9) | B7 |
| `black_summer_share` | Share of the region's land burnt, July 2019 to June 2020, south of 20°S (ruling 10) | B8 |
| `coastal` | The region is within 1 km of the outer edge of the land (ruling 11) | A1 |
| `agricultural_value_2020_21` | Gross value of agricultural production, 2020–21, in dollars (ruling 12) | B10 |
| `campuses` | University main campuses inside the region | B3 |
| `research_facilities` | Research facilities inside the region | B4 |
| `wonders` | Wonders attached to the region (ruling 5) | B5 |

**Finish line**

```
uv sync --project scripts --locked
uv run --project scripts pytest scripts/tests
uv run --project scripts ozciv fetch b1-operating-mines b2-power-stations b6-cyclone-tracks b7-disaster-declarations b8-fire-extent-2019-20 b10-agricultural-value
uv run --project scripts ozciv audit
uv run --project scripts ozciv audit
npm run format:check
```

`ozciv audit` must exit 0, and the second run must leave `DATA_AUDIT.md` unchanged. Then session rule 5 applies, and the test suite runs once more in a fresh clone.

**Acceptance.** Each check runs in `ozciv audit` on the real files.

| # | Check | Expected | Fails when |
|---|---|---|---|
| 1 | Mines read and matched | Between 312 and 382 mines (347 measured); every one inside a region; each mine's `state` matches its region's state, except Christmas Island (`IOT`); Goldfields (51103) has 63 and Bowen Basin – North (31201) has 33, each within 2 | The file is truncated; a join uses the wrong projection |
| 2 | Power stations | Operational capacity by `primary_fuel_type` within 2% of the figures in ruling 7; Latrobe Valley (20504) within 5% of 5,456 MW; Tumut – Tumbarumba (11302) within 5% of 4,058 MW with `renewable_share` at least 0.99; 16 to 20 regions at 1,000 MW or more (18 measured) | Decommissioned stations are counted; hydro is not counted as renewable |
| 3 | Cyclone rows | After the repeated rows are dropped the two files hold 229,949 rows, within 2% (244,242 before) | Rows that are in both files are kept twice |
| 4 | Cyclone counts | `cyclones_100km` within 2 of: Alice Springs (70201) 3, Darwin City (70101) 7, Brisbane Inner (30501) 3, Coffs Harbour (10402) 1, Townsville (31802) 12, Cairns – South (30602) 15. Within 10% of: Outback – North (31502) 41, East Pilbara (51002) 62, West Pilbara (51003) 62, Kimberley (51001) 88 | Every segment is counted (Alice Springs gives 28); "spur" rows are kept |
| 5 | Fire extent | The cut extent covers 128,873 km² within 1%. `black_summer_share` within 0.02 of: Blue Mountains – South (12402) 0.86, Fleurieu – Kangaroo Island (40701) 0.30, Gosford (10201) 0.29, Redcliffe (31305) 0.27, Wanneroo (50503) 0.15. Daly – Tiwi – West Arnhem (70203) and Far North (31501) are 0. 23 to 25 regions are at 0.20 or more | The cut at 20°S is skipped (70203 gives 0.48); areas are taken in degrees |
| 6 | Declarations | `declared_disasters` is exactly 0 in Sydney Inner City (11703), 9 in Inverell – Tenterfield (11002), 13 in Richmond Valley – Hinterland (11202), 12 in Shoalhaven (11401) and 10 in Townsville (31802). In Richmond Valley – Hinterland the hazards are flood 6, storm 4, bushfire 2, cyclone 1. Of the 378 events, 323 count for at least one region | An event counts wherever a council touches the region (Sydney Inner City gives 10, Inverell – Tenterfield 36); suburb rows are kept |
| 7 | Agricultural value | The values sum to within 1% of the workbook's own "Total agriculture" row for Australia, $70,856,911,397 (measured: 0.74% under); 264 regions have a value; Wheat Belt – North (50902) is the highest, within 1% of $2,796 million | State or SA4 rows are added in; a region whose SA2s are all withheld is given 0 |
| 8 | Coastal | 184 to 188 coastal regions (186 measured); none of the ten ACT regions; Alice Springs (70201) is not; Jervis Bay (90103), Surfers Paradise (30910), Port Douglas – Daintree (30604), Whitsunday (31203), Great Lakes (10801) and Bribie – Beachmere (31301) are | Lakes or state borders are treated as coast |
| 9 | Wonders on the map | Every wonder's region is in the wonder's `state` (for the two reefs, the nearest region is); the Sydney Opera House is in Sydney Inner City (11703), Uluru in Alice Springs (70201) and Purnululu in Kimberley (51001); summed over the regions, `wonders` is 40; no wonder that is not `at_sea` has an `outside_km` above 10, and the Bunda Cliffs are in Eyre Peninsula and South West (40601) with an `outside_km` of 3.05, within 0.1 | A Wikidata id points at the wrong thing; a land wonder's pin is out at sea, as the Bunda Cliffs' own item is |
| 10 | Campuses and research facilities | The University of Sydney is in Sydney Inner City (11703), Monash University in Monash (21205) and the Australian National University in North Canberra (80105); the Australian Synchrotron is in Monash (21205); Ryde – Hunters Hill (12602) has `campuses` of at least 1 | A university takes the coordinates of a regional campus |

Coverage: every metric has a value for all 340 regions, except `renewable_share` (only where a station has capacity) and `agricultural_value_2020_21` (264). The Metrics table gives the reason for both gaps.

### Session 3.1d — The distribution report · Opus · effort medium · short

| # | Task | Model | Why this model | Skills | Output |
|---|---|---|---|---|---|
| 1 | The region table: every metric of 3.1a and 3.1c for every region | Opus | Mechanical | `tdd` | `reports/region_metrics.csv` |
| 2 | The distribution report: the figures, the draft rules' pass counts and the litmus regions | Opus | Prepares exactly what the Fable gate needs and nothing more | `tdd` | `scripts/ozciv/report.py`, `reports/distribution_report.md` |

- **Type:** AFK
- **Blocked by:** 3.1c merged.
- **Branch:** `p3/3.1d-distribution-report`, from `main`.
- **Readiness:** Opus-ready once 3.1c is merged. Checked against the ship-loop checklist on 2026-11-28.

**User stories**

- As Fable at the 3.2 gate, I can read the distribution of every metric, see how many regions each draft rule catches, and try a different threshold on one table without opening raw data.

**Out of scope**

- Choosing a region's primary badge: margins, spread units, tie-breaks and fallback order (3.3).
- Deciles and yields (3.2 and 3.3). The report uses percentiles of raw metrics only.
- Changing any threshold. The draft values of PLAN §9.2 are copied as they are.
- Any new dependency, and any new top-level `ozciv` command.

**Rulings**

1. **Where it runs.** The same `ozciv audit` run writes both files under `reports/`, after the checks. `scripts/ozciv/report.py` has two functions: `region_table(metrics, names)` and `render(metrics, names)`, where `metrics` is the 3.1a table joined to the 3.1c table on the region code, and `names` gives each code its region's name.
2. **`region_metrics.csv`.** One row per region, sorted by code: `code`, `name`, `state`, `in_capital_city`, then each of the 93 metrics followed by its flag (60 from 3.1a, 33 from 3.1c). Write a number with `repr` of a Python float rounded to 10 significant digits, a missing value as an empty cell, and a boolean as `true` or `false`, so that two runs give the same bytes.
3. **Two draft quantities.** `production_share` is `industry_share_b` + `industry_share_c` + `industry_share_d`. `science_draft` is the mean of `degree_share`, `stem_share` and `industry_share_m` after each is standardised: the value minus the median, divided by the median absolute deviation, both taken over the regions that have a value, with no scaling factor. Either quantity is missing for a region where any of its parts is missing. They are columns of the report only: they are not metrics and are not in the CSV.
4. **Percentile conditions.** "Top tenth" means at or above the 90th percentile of the regions with a value, and "top 15%" the 85th. Percentiles use linear interpolation, NumPy's default.
5. **The draft rules.** They live in one table in `report.py`, `DRAFT_RULES`, copied from this table. A rule passes for a region when every one of its conditions passes; where a row says "or", either part is enough. A condition on a missing value does not pass.

   | Rule | Kind | Conditions |
   |---|---|---|
   | FIFO Outpost | badge | `industry_share_b` ≥ 0.20; `jobs_per_employed_resident` ≥ 1.25; `visitor_share` ≥ 0.10 |
   | Mining Hub | badge | `industry_share_b` ≥ 0.10 |
   | Ag Heartland | badge | `industry_share_a` ≥ 0.15 |
   | Finance District | badge | `industry_lq_k` ≥ 2.5; `jobs_per_employed_resident` ≥ 1.5 |
   | Government Town | badge | `industry_share_o` ≥ 0.18 |
   | Science Campus | badge | `science_draft` in the top 15%; `campuses` + `research_facilities` ≥ 1 |
   | Factory Belt | badge | `industry_share_c` ≥ 0.13 |
   | Powerhouse | badge | `generation_mw` ≥ 1,000 |
   | Renewable Powerhouse | badge | `generation_mw` ≥ 1,000; `renewable_share` ≥ 0.60 |
   | Tourism Coast | badge | `coastal`; `industry_lq_h` ≥ 1.6; `unoccupied_dwelling_share` ≥ 0.15 |
   | Retirement Coast | badge | `coastal`; `median_age` ≥ 48 |
   | Boomtown | badge | `population_growth_5y` ≥ 0.15 |
   | Freight Hub | badge | `industry_lq_i` ≥ 2.0 |
   | Knowledge Suburb | badge | `in_capital_city`; `science_draft` in the top 15% |
   | Commuter Belt | badge | `in_capital_city`; `jobs_per_employed_resident` ≤ 0.45 |
   | Inner City | fallback | `in_capital_city`; `density` ≥ 2,500 |
   | Suburbia | fallback | `in_capital_city` |
   | Remote Country | fallback | `density` < 0.1 |
   | Regional City | fallback | `density` ≥ 20 |
   | Wonder Host | trait | `wonders` ≥ 1 |
   | Housing Squeeze | trait | `price_to_income` in the top tenth, or `rent_stress_share` in the top tenth |
   | Cyclone Alley | trait | `cyclones_100km` in the top tenth |
   | Black Summer | trait | `black_summer_share` ≥ 0.20 |
   | Disaster-Prone | trait | `declared_disasters` in the top tenth |
   | Solar Rooftops | trait | `solar_installations_per_1000_dwellings` in the top tenth |
   | High Income | trait | `median_household_income_weekly` in the top tenth. PLAN writes this as "Gold 10"; the two are the same thing |
   | Young | trait | `median_age` ≤ 32 |

   Country Shire, the last fallback, has no condition and is not in the table. Each rule is counted on its own: a fallback is counted as if no badge had passed.
6. **The litmus regions**, by code, with the rule the report shows for each. Match them by code: PLAN §9.4 writes the names with a different dash from the boundary file.

   | Code | Region | Rules to show |
   |---|---|---|
   | 51002, 51003 | East Pilbara, West Pilbara | FIFO Outpost |
   | 31201, 51103 | Bowen Basin – North, Goldfields | Mining Hub, FIFO Outpost |
   | 11703, 20604 | Sydney Inner City, Melbourne City | Finance District |
   | 80105, 80106 | North Canberra, South Canberra | Government Town |
   | 50902 | Wheat Belt – North | Ag Heartland |
   | 21204 | Dandenong | Factory Belt |
   | 20504 | Latrobe Valley | Powerhouse |
   | 30910, 30604, 31203 | Surfers Paradise, Port Douglas – Daintree, Whitsunday | Tourism Coast |
   | 10801, 31301 | Great Lakes, Bribie – Beachmere | Retirement Coast |
   | 21304, 21305 | Melton – Bacchus Marsh, Wyndham | Boomtown |
   | 11701 | Botany | Freight Hub |
   | 12602, 21205 | Ryde – Hunters Hill, Monash | Science Campus |
   | 51001, 70201 | Kimberley, Alice Springs | Remote Country, Wonder Host |

7. **`distribution_report.md`**, in this order:
   - For each of the 93 metrics and the two draft quantities: how many regions have a value; how many are missing under each flag; the minimum, the 10th, 25th, 50th, 75th and 90th percentiles and the maximum; and the five highest and five lowest regions by name. A true-or-false metric shows only how many regions are true.
   - For each rule of ruling 5: the threshold each percentile condition works out to; how many regions pass each condition; how many pass the rule; and their names when there are 60 or fewer.
   - For each litmus region of ruling 6 and each rule shown for it: every condition's value beside its threshold, and whether the rule passes.
   - The coastal regions that are in a capital city, by name. Session 3.2 wants to see them (see "Carried from the 3.1b readiness pass").

   Print a number to four significant digits.

**Finish line**

```
uv sync --project scripts --locked
uv run --project scripts pytest scripts/tests
uv run --project scripts ozciv audit
uv run --project scripts ozciv audit
npm run format:check
```

`ozciv audit` must exit 0, and the second run must leave `DATA_AUDIT.md` and both files under `reports/` unchanged. Then session rule 5 applies, and the test suite runs once more in a fresh clone.

**Acceptance.** Each check runs in `ozciv audit` on the real files. The pass counts were measured in the readiness pass from the merged 3.1a metrics.

| # | Check | Expected | Fails when |
|---|---|---|---|
| 1 | The table is whole | 340 rows and 190 columns: four, then 93 metrics each with its flag | A metric is in the code but not in the table |
| 2 | The report is whole | 95 sections of figures, 27 rules, and all 23 litmus codes found | A litmus region is matched by name and not found |
| 3 | The draft quantities | `science_draft` has 338 values, and its 85th percentile is 2.235 within 0.005; `production_share` has a median of 0.0774 within 0.0005 | The deviation is scaled; a mean is used in place of the median |
| 4 | Pass counts of rules that use only 3.1a metrics | FIFO Outpost 8, Mining Hub 22, Ag Heartland 40, Finance District 4, Government Town 12, Factory Belt 25, Boomtown 35, Freight Hub 21, Knowledge Suburb 51, Commuter Belt 22, Inner City 49, Remote Country 11, Regional City 228, Young 15, High Income 34, Housing Squeeze 63, Solar Rooftops 34, each exactly | "≥" is read as ">"; a missing value is counted as passing; "or" is read as "and" |
| 5 | Litmus values | Sydney Inner City's `industry_lq_k` is 5.763, Dandenong's `industry_share_c` 0.210, North Canberra's `industry_share_o` 0.413 and East Pilbara's `industry_share_b` 0.553, each within 0.001 | The wrong industry letter is used for a rule |
| 6 | Rebuild is deterministic | Two runs give the same bytes in both files | Numbers are written at full float precision |

### Session 3.1e — Per-hex hazards and where points are drawn · Opus · effort medium

| # | Task | Model | Why this model | Skills | Output |
|---|---|---|---|---|---|
| 1 | The per-hex cyclone and fire values | Opus | The joins of 3.1c, per hex | `tdd` | `scripts/ozciv/hexes.py` |
| 2 | The hex each facility and wonder is drawn on | Opus | A rule on the frozen grid | `tdd` | same module |
| 3 | Audit table and checks | Opus | Mechanical | `verification-discipline` | `scripts/ozciv/audit.py`, `DATA_AUDIT.md` |

- **Type:** AFK
- **Blocked by:** 3.1c merged. It needs none of Renzo's files, and it does not wait for 3.1d or 3.2.
- **Branch:** `p3/3.1e-hexes`, from `main`.
- **Readiness:** Opus-ready once 3.1c is merged. Checked against the ship-loop checklist on 2026-11-28.

**User stories**

- As session 3.3, I can export the two per-hex hazard arrays and every point's hex from functions that already exist.
- As a visitor, I see a facility or a wonder on a tile of the region that truly holds it.

**Out of scope**

- Terrain (3.1f).
- Writing `public/data/` or any committed per-hex file (3.3).
- Changing `grid.v1`, the overrides or the landmass names.
- Any new dependency.

**Rulings**

1. **One module**, `scripts/ozciv/hexes.py`, with two functions that `ozciv audit` calls.
2. **`hex_hazards(grid, tables, regions, region_values)`** returns one row per land hex: `hex`, `cyclones`, `black_summer`, and `black_summer_drawn`. `region_values` is the table from `places.place_metrics`, which `ozciv audit` has already worked out.
   - **True land** is the union of the seated regions' polygons: the regions that are not in the grid's `inset_regions`. Build it with `landmask.true_land`, which takes a list of those regions' polygons. `landmask.overlaps` then gives the area of each piece of true land inside each hex; add them up per hex.
   - `black_summer_drawn` is measured where the hex is drawn: the area of the hex that is both true land and inside the cut extent (`places.fire_extent`), divided by the area of the hex that is true land. It is 0 where the hex has no true land.
   - `cyclones`, for a hex that is not displaced, is the number of distinct storms with a segment at cyclone strength (`places.cyclone_segments`) within 100 km of the hex's centre.
   - A displaced hex takes its region's values (PLAN §6.4): `cyclones` is the region's `cyclones_100km`, and `black_summer` is the region's `black_summer_share`. For every other hex `black_summer` equals `black_summer_drawn`.
3. **`point_hexes(grid, points, regions)`**, where `points` is `places.points`, returns one row per point that has a region: `id`, `hex`, `inset`, `q`, `r` and `cell_kind`. This settles the item carried from session 2.2.
   - A facility or wonder is drawn on the hex of its own region whose centre is nearest the point's true position. Ties go to the lower hex id. Land with no hex of its own (the nine islands of 200 km² or more, and every smaller one) is covered by the same rule. `hex` is that hex's id, `q` and `r` are its coordinates, and `cell_kind` is 0.
   - A point in one of the four inset regions has no hex in `grid.v1`. `inset` is `true`, `hex` is −1, and `q`, `r` and `cell_kind` are empty. Session 3.3 puts it on the inset hex.
   - A wonder that is `at_sea` is drawn on the lattice cell that contains its true position, found with `hexmath.to_hex` and the grid's origin. If that cell is a land hex, use the cell that is not a land hex whose centre is nearest the wonder's true position, ties to the lower `q` and then the lower `r`. (Answered on 2026-11-29: the distance is from the true position, as built. Neither wonder at sea is in a land hex's cell today.) A coast-ring cell is allowed. `q` and `r` are the cell's coordinates; `cell_kind` is 1 for a coast-ring cell and −1 for open sea beyond the grid; `hex` is the coast-ring cell's id, or −1. Session 3.3 writes the cell with `kind` 2. The wonder stays attached to its region from 3.1c.
   - Several points may share a hex.
4. **Audit.** The generated section gains a Hexes table: how many land hexes have a `cyclones` above 0 and a `black_summer` above 0; the largest of each; how many points landed on a land hex, on an inset hex and at sea; and two sha256 hashes, one for each function's output written as CSV: `hex_hazards` sorted by `hex`, `point_hexes` sorted by `id`, with numbers, missing values and booleans written as 3.1d, ruling 2, says. The hashes are what make a rebuild checkable, and they give session 3.3 something to pin.

**Finish line**

```
uv sync --project scripts --locked
uv run --project scripts pytest scripts/tests
uv run --project scripts ozciv audit
uv run --project scripts ozciv audit
npm run format:check
```

`ozciv audit` must exit 0, and the second run must leave `DATA_AUDIT.md` unchanged. Then session rule 5 applies, and the test suite runs once more in a fresh clone.

**Acceptance.** Each check runs in `ozciv audit` on the real files. A place's hex is the land hex whose cell contains the place.

| # | Check | Expected | Fails when |
|---|---|---|---|
| 1 | Fire, hex by hex | `black_summer_drawn` within 0.03 of: Flinders Chase on Kangaroo Island (136.70, −35.95; hex 11356) 0.985, the Batemans Bay hinterland (150.05, −35.60; hex 11523) 0.988, Mallacoota (149.75, −37.55; hex 11826) 0.877, Corryong (147.90, −36.20; hex 11586) 0.859, Cobargo (149.89, −36.39; hex 11664) 0.580, the Stirling Range (118.05, −34.37; hex 11114) 0.139. It is 0 at Alice Springs (hex 4638), Melbourne (hex 11780) and Jabiru in Kakadu (132.83, −12.67; hex 161) | Fire is not cut to true land; the 20°S cut is skipped (Jabiru is above 0) |
| 2 | Fire, in total | Burnt true land summed over all land hexes (`black_summer_drawn` × the hex's true land) is 126,325 km² within 1%, which is 98% of the regions' total; `black_summer_drawn` is 0.5 or more in 134 hexes, within 3; no hex whose centre is north of 19.5°S has a `black_summer_drawn` above 0 | A hex's whole area is used in place of its true land |
| 3 | The displaced-hex rule | The hex at Wollemi (150.25, −33.00; hex 10872) is displaced: its `black_summer_drawn` is 0.438 within 0.03, and its `black_summer` equals its region's `black_summer_share`. All 187 displaced hexes carry their region's two values | A displaced hex is measured where it is drawn |
| 4 | Cyclones, hex by hex | `cyclones` within 2 of: Karratha (116.85, −20.74; hex 3285) 19, Exmouth (114.13, −21.93; hex 4164) 18, Broome (122.23, −17.96; hex 1755) 17, Cairns (145.77, −16.92; hex 1567) 11, Townsville (146.80, −19.26; hex 2608) 9, Darwin (130.84, −12.46; hex 153) 7, Brisbane (153.03, −27.47; hex 8037) 3, Perth (115.86, −31.95; hex 10232) 2, Alice Springs (133.88, −23.70; hex 4638) 0 | Every segment is counted; the distance is taken from a corner |
| 5 | Cyclones against the region | No hex whose centre lies inside its region's true polygon has more storms than the region's `cyclones_100km` | A different strength rule is used for hexes |
| 6 | Every point has a home | Every point with a region is on a hex of that region, or `inset`, or at sea on a cell that is not a land hex; all 40 wonders are placed, two of them at sea; the Christmas Island mine is `inset` | A point is drawn on the nearest hex of any region |
| 7 | Rebuild is deterministic | Two runs of `ozciv audit` print the same two hashes. Within one run the audit builds `hex_hazards` once and checks that both functions return their rows sorted and unique (answered on 2026-11-29: as built; a second build inside the audit is not wanted) | Rows are written in an unsorted order |

### Session 3.1f — Terrain · Opus · effort medium

| # | Task | Model | Why this model | Skills | Output |
|---|---|---|---|---|---|
| 1 | Three terrain sources: elevation, the Köppen grids, the forest raster and its attribute table | Opus | Ingestion, two of them by hand | `tdd` | `scripts/ozciv/sources/b9*.py`, `scripts/ozciv/fetch.py`, manifest entries |
| 2 | Terrain class and features for the 11,329 land hexes | Opus | Raster summary to a written rule | `tdd` | `scripts/ozciv/terrain.py` |
| 3 | The five checks of DESIGN.md §4.4, and the audit table | Opus | Mechanical | `verification-discipline` | `scripts/ozciv/audit.py`, `DATA_AUDIT.md` |

- **Type:** AFK
- **Blocked by:** 3.1e merged, because both add to `ozciv audit`; and Renzo, for three files placed by hand (ruling 1). His reading of the Bureau's terms is not needed to run this session. It is needed before session 3.3 exports terrain.
- **Branch:** `p3/3.1f-terrain`, from `main`.
- **Readiness:** Opus-ready once 3.1e is merged and the three files are on disk. Checked against the ship-loop checklist on 2026-11-28.

**User stories**

- As session 3.3, I can export `terrain` and `feature` for every land hex from one function.
- As a visitor, I see mountains, forest and desert where they are.

**Out of scope**

- The four inset hexes' terrain: session 3.3 writes it from the table in DESIGN.md §4.3.
- Writing `public/data/`, or committing any per-hex value. The Terrain table's counts and its hash are committed; nothing else derived from the Köppen grid is.
- Drawing Lake Torrens or Lake Gairdner; any new source.
- Any new dependency. `rasterio` in this project reads NetCDF, GeoTIFF and ASCII grids (checked in the readiness pass). If it cannot read a Köppen file, stop and ask.

**Rulings**

1. **Sources.** Three source modules, registered in `SOURCES`, with `region_keyed` false.

   | Source id | Files | How they arrive |
   |---|---|---|
   | `b9-etopo-elevation` | `etopo_2022_60s_au.dods`, about 22 MB, from `https://www.ngdc.noaa.gov/thredds/dodsC/global/ETOPO2022/60s/60s_surface_elev_netcdf/ETOPO_2022_v1_60s_N90W180_surface.nc.dods?z[2700:1:4860][17520:1:20100]` | By script |
   | `b9-koppen-climate` | The Bureau's Köppen grids for 1991–2020, "major zones" and "minor zones" (product IDCJCM0006) | By hand. Renzo saves both, under their own names, in `data/raw/b9-koppen-climate/`. Read the folder, name the two files in the module's `Download` entries with `manual=True`, and stop if it does not hold exactly those two |
   | `b9-forests` | `aus_for23.tif` (3.1 GB), and `aus_for23_attributes.csv` (45 KB) from `https://data.gov.au/data/dataset/c426860e-9b55-404e-9892-e975794018d5/resource/849a0d00-577a-4eb2-b77f-4d63264201ae/download/aus_for23_attributes.csv` | The raster by hand: Renzo unpacks the whole of `geo_tiff.zip` into `data/raw/b9-forests/`, because the zip is Deflate64, which Python cannot read. The attribute table by script |

2. **The elevation answer.** After the line `Data:` the response holds the number of cells as a 4-byte big-endian integer, twice, and then the cells as big-endian 32-bit floats, row by row from south to north. The two axis vectors follow and are not needed. That is how session 4.1 read it. The grid has 2,161 rows and 2,581 columns. NOAA publishes this grid as cell-registered: the centre of row `i` of the whole grid is at latitude −90 + (`i` + 0.5) ÷ 60, and the centre of column `j` at longitude −180 + (`j` + 0.5) ÷ 60, so this subset runs from 44.99°S to 8.99°S and from 112.01°E to 155.01°E. A file with any other number of cells is an error. `fetch` cannot open a `.dods` file to check it, so the module's `parse` is the check.
3. **A server that answers 503.** NOAA's server did so once in session 4.1 and then worked. `ozciv.fetch` retries a file that arrives broken, but an HTTP error ends the download at once. Extend the one retry to an answer of 500 or above, after a pause of ten seconds.
4. **What a raster source's `parse` returns.** One row per file: `file`, `width`, `height`, `crs` and `nodata`; `key` is `file`. The `.dods` file states no CRS and no nodata value, so its row has `EPSG:4326`, written in the module, and an empty `nodata`. For `b9-forests` it returns the attribute table (`VALUE`, `COUNT`, `FOR_TYPE`, `COVER_CODE`), and `key` is `VALUE`. No `parse` reads a raster's cells, apart from counting the elevation file's.
5. **One module.** `scripts/ozciv/terrain.py` reads the cells. `terrain(grid, regions, raw_dir)` returns one row per land hex: `hex`, `terrain`, `feature`, and the measures behind them (`high_ground`, `relief`, `mean_elevation`, `forest_share`, and the number of cells of each climate class: `cells_desert`, `cells_grassland`, `cells_tropical`, `cells_subtropical` and `cells_temperate`). The rules are DESIGN.md §4 in full: six terrain classes, four terrain features, the three measures, and the displaced-hex rule (a one-hex footprint at the region's true place). Keep the arithmetic in functions that take arrays, so `pytest` can drive them with small made-up rasters.
6. **Testing a cell's centre against true land.** DESIGN.md §4.2 counts a cell only when its centre is inside true land. For the forest raster, project true land to the raster's own CRS and rasterise it onto the raster's own grid, a window at a time, with `rasterio.features.rasterize` and `all_touched=False`, which marks a cell when its centre is inside. That is a mask on the source's grid; it does not resample the source. For elevation and climate, whose grids are small, test the centres as points.
7. **The forest raster is large.** It has about 769 million cells. Read it in windows. Keep the per-hex counts (dense-forest cells and all cells) under `data/interim/terrain/`. Name the file for four things, so that a change in any of them makes a new one: the raster's sha256 and the attribute table's, both taken from the manifest and not worked out again; the sha256 of `grid.v1.json`; and a version number in `terrain.py` that goes up whenever the dense-forest rule changes. `ozciv audit` prints one line saying whether the forest counts came from the cache or from the raster. That line goes to the screen only, never into `DATA_AUDIT.md`. `data/interim/` is ignored by git.
8. **The Köppen grids.** Read them with `rasterio`. Their numeric codes have not been seen; DESIGN.md §4.4 check 3 says which grid to use and when to stop.
9. **Audit.** The generated section gains a Terrain table: hexes per class and per feature; each of the five checks with its numbers; and the sha256 of the function's output written as CSV with the columns `hex`, `terrain` and `feature`, sorted by `hex`. A failed check stops the session: hand off with the numbers.

**Finish line**

```
uv sync --project scripts --locked
uv run --project scripts pytest scripts/tests
uv run --project scripts ozciv fetch b9-etopo-elevation b9-koppen-climate b9-forests
uv run --project scripts ozciv audit
uv run --project scripts ozciv audit
npm run format:check
```

`ozciv audit` must exit 0, and the second run must leave `DATA_AUDIT.md` unchanged. Then session rule 5 applies, and the test suite runs once more in a fresh clone.

**Acceptance.** Each check runs in `ozciv audit` on the real files.

| # | Check | Expected | Fails when |
|---|---|---|---|
| 1 | The five checks of DESIGN.md §4.4 | All pass, with their numbers in the Terrain table | The displaced-hex rule is skipped (22 mountains among displaced hexes, not 5 to 11); the forest threshold counts woodland; a climate code is put in the wrong class |
| 2 | Every land hex has a class | 11,329 rows, and `terrain` is from 0 to 5 in every one | A hex with no climate cell is left empty |
| 3 | The elevation grid is the right way up | 2,161 rows by 2,581 columns; the cell nearest Mount Kosciuszko (148.26, −36.46) is above 1,800 m, and the cell nearest Kati Thanda–Lake Eyre North (137.37, −28.37) is below 0 m | Rows are read from north to south; rows and columns are swapped |
| 4 | Rebuild is deterministic | Two runs print the same hash, and the second prints that the forest counts came from the cache | The cache is keyed by file name alone |

**Carried from the 3.1b readiness pass.** Each goes into that session's readiness pass:

- **3.2:** the universities list follows TEQSA's register, which on 2026-11-29 still lists The University of Adelaide and the University of South Australia beside Adelaide University, which replaced them. Decide whether `campuses` counts all three. The Australian University of Theology teaches through affiliated colleges and is pinned at Sydney's own point: decide whether it counts too.
- **3.2:** `coastal` is judged on the ABS boundary. That boundary leaves tidal rivers and harbours outside the polygons in Sydney, Brisbane and Perth, but not in Melbourne: Parramatta counts as touching the sea and Melbourne City does not. The report lists the coastal regions in capital cities; decide whether the two coast badges need a stricter test. Review the list of research facilities, because Science Campus depends on it. The fire limit at 20°S, the 34-knot rule, the hazard grouping of declarations and the groups of mines and fuels are Fable rulings from the readiness pass, not plan decisions: change them here if the distributions say so. At the draft thresholds every region in the top 15% for science is in a capital city, so Knowledge Suburb and "science in the top 15%" catch the same 51 regions.
- **3.3, from session 3.2 (ADR-0014):**
  - `score.py` reads the two frozen configs and nothing else about the rules. `badges.config.json` states the procedure in its `procedure` list; `yields.config.json` defines the three derived quantities and the scale.
  - The golden test is `reports/scoring_calibration.csv`: for each of the 340 regions its badge, margin to three decimals, runner-up, the rules that pass, its traits and its six yields. The evaluator must match every cell. The counts are in ADR-0014: 209 regions with a badge, 131 with a fallback badge.
  - `ozciv audit` recomputes the twelve spread units from the metrics and compares each with the frozen number, to four significant figures. A difference means the data moved and the calibration must be run again; it is not a reason to edit the config.
  - `campuses` counts a university only where it has a main campus of its own and has not been replaced. That leaves out The University of Adelaide, the University of South Australia and the Australian University of Theology: 41 of the 44 rows count. Adelaide City goes from 3 to 1 and Sydney Inner City from 4 to 3. The readiness pass says how the three rows are marked in `data/curated/universities.csv`, and re-measures 3.1c's check 10 and 3.1d's table. No badge, trait or yield changes.
  - Each badge's `sentence` is a template: `{metric|format}`, with the formats listed in the config. `badges.v1.json` carries the templates; the site fills them in.
  - A check's `op` can now be `<` or `is`, and its threshold can be true or false (PLAN §7).
  - `reports/distribution_report.md` keeps the draft rules and the draft science quantity. It is the record of what the gate read; do not bring it into line with the configs.
  - `solar_installations_per_1000_dwellings` counts the installations made in the latest year. The Solar Rooftops trait and its label must say so.
- **3.3:** the two hashes of 3.1e (in the Hexes table of `DATA_AUDIT.md`) pin the functions' output in the 3.1d number format, where every number is written as a float ("11356.0"). That format is for the hashes only; the export writes whole numbers as integers.
- **3.3:** the export takes the per-hex hazards and each point's hex from 3.1e, and terrain from 3.1f. It writes a wonder that is at sea with `kind` 2, on a coast-ring cell if 3.1e put it there, and a point in an inset region on the inset hex. The flag `not_applicable` is new. The curated lists cite Wikidata, TEQSA and operators' pages, which are not in the manifest, so the Receipts need a row for each. Two things 3.1c parsed and nothing shows yet, for this session's readiness pass to place: a power station's record date, `attribute_source_date`, which belongs in the Receipts entry for B2; and the fire metric's label, "Share of land burnt, July 2019 to June 2020, south of 20°S", which belongs in the metric's entry in `national.v1.json`. It does not export terrain until Renzo has confirmed the Bureau's terms for the Köppen grid. Labels: "Share of land burnt, July 2019 to June 2020, south of 20°S" and "Cyclones that passed within 100 km at cyclone strength, since 1980".
- **5.1:** Fable writes each wonder's one-line description in the readiness pass: one plain line of at most 120 characters saying what the place is, never what to do there (ADR-0009). The legend's small print for the Black Summer choice says that fire north of 20°S is left out and why, and the "Where the map bends the truth" tab lists it. On the fire layer a displaced hex shows its region's share, not the ground it is drawn on: the hex drawn at Wollemi is a Sydney district.

### Session 3.2 — Scoring calibration · **Fable** · effort high · short

| # | Task | Model | Why this model | Skills | Output |
|---|---|---|---|---|---|
| 1 | Set final thresholds and priority for each badge against the real distributions | Fable | Scoring-model tradeoff | `fable-orchestration`, `why-when-what` | `data/frozen/badges.config.json` |
| 2 | Set the composite weights for Science and Production; confirm the yield scale | Fable | Same | `fable-orchestration` | `data/frozen/yields.config.json` |
| 3 | Check the litmus regions and the coverage limits (PLAN §9.3–9.4); write down every threshold changed from the PLAN draft and why | Fable | The honesty of the map depends on these being defensible | — | `docs/decisions/<next number>-scoring-calibration.md` |

- Input is `reports/distribution_report.md`, `reports/region_metrics.csv` and PLAN §8–§9 only. The table is there so a different threshold can be tried in a few lines. Fable does not open raw data; that is how the session stays short.
- **Blocked by:** 3.1d merged. It does not wait for 3.1e or 3.1f.
- **Acceptance:** all litmus regions land on their expected badge or the miss is explained; coverage limits hold; both config files frozen with hashes.
- **Outcome, 2026-11-29.** Worked out by a scratch script from `reports/region_metrics.csv`, outside the pipeline; the result for all 340 regions is `reports/scoring_calibration.csv`.

  | Check | Result |
  |---|---|
  | Litmus regions | 23 of 23 on an expected badge. Two expectations were widened, with the reason in ADR-0014: Great Lakes (Tourism Coast, runner-up Retirement Coast) and Wyndham (Freight Hub, runner-up Boomtown) |
  | Every badge on 3 to 60 regions | Holds: 3 (Finance District) to 29 (Ag Heartland) |
  | Suburbia on at most 25% | Holds: 51 regions, 15% |
  | No rule on a metric missing for over 5% | Holds: at most 10 regions, 2.9% |
  | `data/frozen/badges.config.json` | sha256 `0038e2e995391b6eabe60b22454ae1e6d5623961f18cf24991901c96e2035bc3` |
  | `data/frozen/yields.config.json` | sha256 `a45342a0f5303e7f5f7732d7d6da9e7121b50c9d24b4a5bf5dd87d324828b855` |
  | `reports/scoring_calibration.csv` | sha256 `9f793666a3398184f0e0b7dd56f5f55e74979f4801d995a058f6f73b399a881e` |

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

- **3.1f** (it was part of 3.1b): terrain is DESIGN.md §4, with its five checks, for the 11,329 land hexes only. A displaced hex is measured over a one-hex footprint at its region's true place, not where it is drawn. (Folded into the 3.1f ticket.)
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
