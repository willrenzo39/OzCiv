# HANDOFF — 2026-11-28 — after session 2.1 (grid generator)

## State now
- The grid generator is built, test-first, on branch `p2/2.1-grid-generator`. It is committed and not pushed. Code: `scripts/ozciv/hexmath.py` and `scripts/ozciv/grid/` (`inputs`, `landmask`, `seating`, `metrics`, `gridfile`, `build`, `contact`, `grid.schema.json`, an empty `overrides.json`). CLI: `ozciv grid --width <km>` and `ozciv grid --sweep`.
- **40 km and 48 km pass every hard invariant.** Their grids, metrics and 13-view contact sheets are in `reports/grid/40/` and `reports/grid/48/`.
- **28 km and 32 km fail the repair pass.** Lattice-isolated peninsula hexes stop them: Shark Bay at both widths, and the Cobourg Peninsula at 32 km. Ruling 13 says to exit non-zero and hand off. Each writes `reports/grid/<w>/failed.json` and no grid. The question is below under still-needs-Fable.
- Verified this session: 132 pytest tests pass, with no network and no `data/raw/`. Two full sweeps gave byte-identical `grid.json` and `metrics.json` at 40 and 48 km. The PNGs are 26 files, at most 1,600 px wide and 377 KB. The figures reproduce the readiness note: 177 and 35 regions smaller than a hex at 40 km, and Sydney at 5.3×.
- New dependencies: `ortools` 9.15, `rasterio` 1.5.2, `matplotlib` 3.11.2 and `jsonschema` 4.26, all on PLAN §4.4. `reports/` was added to `.prettierignore`.
- Three-axis review (quality, security, spec), run as subagents. The fixes are applied; see Gate status.

## Frozen artifacts
| File | Hash | Frozen in |
|---|---|---|
| none yet; `data/frozen/` does not exist | | first freeze is `grid.v1.json` at 2.2 |

## Next session
**A short Fable ruling on Q1 below.** Then an Opus continuation, "2.1b", implements it and re-runs the sweep (about 25 minutes of compute). After that, **2.2 — Grid sign-off** (Fable, effort high) runs from `reports/grid/summary.md`, as PHASES §4 says. Ruling Q1 at the start of 2.2 also works, and its code change then goes to an Opus subagent with the re-runs.

## Tier-tagged open items
- **Still-needs-Fable:**
  - **Q1. A stray piece that touches no other region.** At 28 and 32 km, a few hexes on the mainland pass the land rule but are cut off from their own territory by sea cells. No other region touches them, so ruling 13 can neither repair them nor call them split by water, because other regions share the mainland. The cases:
    - Gascoyne 51102: Peron Peninsula and Edel Land in Shark Bay, 113.4–113.7°E, 25.7–26.5°S.
    - Daly – Tiwi – West Arnhem 70203: Cobourg Peninsula, 132.1–132.4°E, 11.4°S.

    The options:
    - (a) Judge "split by water" on the lattice: a stray piece is allowed when no hex of another region touches it. Recommended. It keeps the whitelist derived, it fixes every width, and these pieces really are separated by water on the drawn map.
    - (b) Keep ruling 13 and let 2.2 add overrides for the chosen width.
    - (c) Drop 28 and 32 km.
  - **Q2. Confirm six interpretations made where the ticket was silent.** None changes a ruled formula.
    1. **Big negative cost.** OR-Tools rejects any arc cost above about INT64_MAX ÷ 2.4 ÷ nodes. So the cost of each region's capacity-1 arc is the provable bound, (regions + 1) × max arc + 1, capped at INT64_MAX ÷ (3 × nodes). Ruling 11's assertion that every capacity-1 arc is used held at 40 and 48 km. When it holds, the result is still the exact optimum.
    2. **Repair pass.** It recomputes the strays at the start of each round and re-checks each one at the moment it is processed.
    3. **land(h).** It is computed as the sum of a(h, r). On the real data, the union of the regions and the sum of their areas differ by 3×10⁻⁷ km².
    4. **Tie rules.** A hex's landmass goes to the larger landmass. The threshold goes towards 40, then to the lower value. A grid-cell centre on a border goes to the lower code. A forced-land hex goes to the nearest landmass, and on a tie to the larger one.
    5. **View extents.** South-east Queensland is Greater Brisbane plus the Gold Coast and Sunshine Coast SA4s. Tasmania is the state's regions. The Top End is the box 129–137.5°E, 10.8–16°S.
    6. **Sweep behaviour.** `--sweep` records a failed width and carries on with the others, and still exits 1.
  - **Session 2.2** (unchanged scope). It now also has these:
    - Soft-target misses at 40 and 48 km. Seats outside the capital cities that are not displaced: 0.727 and 0.600 against 0.97. City displacement median: 1.76 and 1.92 against 1.5. City displacement p95 at 48 km: 3.57 against 3.5.
    - Large regions beside enlarged clusters each ending up with one displaced hex: Shoalhaven, Baw Baw, Toowoomba, Geelong.
    - The 14 and 18 unplaced landmasses of 200 km² or more, listed in metrics as override candidates.
  - Readiness passes for 3.1b and for 3.2 onward, as before. A ship-loop retro entry for this session.
- **Opus-ready:**
  - 2.1b, once Q1 is ruled: a small change to `seating.repair` and its test, then `ozciv grid --sweep` twice.
  - 3.1a, once this branch is merged. It shares `scripts/uv.lock`.
- **Renzo-only:**
  1. Push `p2/2.1-grid-generator` and open the PR when you're ready. It commits about 6 MB of `reports/grid/`, which the 2.2 gate reads without running anything.
  2. Items 2 to 9 from the previous handoff still stand: the licence rule, FIRMS, Köppen, the retro fixes, the 28 km candidate, the two decision records, `ruff`, and the stale lines. See `docs/handoff-archive/2026-11-28-after-ship-loop-retrofit.md`.
  3. Done 2026-11-28: `uvx pip-audit` found no known vulnerabilities in the 42 pinned packages of `scripts/uv.lock`, dev group included. It audited a `uv export --locked` with `--no-deps`.

## Gate status
Session 2.1 acceptance, for all four widths: **not met.** It holds at 40 and 48 km and fails at 28 and 32 km (Q1).

| Check | 28 | 32 | 40 | 48 | Evidence |
|---|---|---|---|---|---|
| One region per land hex; every seated region has a hex | fail* | fail* | pass | pass | `metrics.json` `hard_invariants`; `gridfile.validate` on write |
| Connected per landmass, apart from split_by_water | **fail** | **fail** | pass | pass | independent piece count in `metrics.compute`; `failed.json` |
| Byte-identical over two runs | – | – | pass | pass | sha256 of both sweeps identical: 40 `3ae38b0f…`, 48 `91051266…` |
| Hex land within 1% of true land | – | – | 1.0010 | 0.9998 | `land_area_ratio` |
| Every metric in metrics.json | – | – | pass | pass | `test_every_metric_of_the_ticket_is_in_metrics_json` plus the files |
| Summary and every contact-sheet view | – | – | pass | pass | `reports/grid/summary.md`; 13 PNGs per width, ≤ 1,600 px, ≤ 377 KB |
| `data/frozen/` untouched, `overrides.json` empty | pass | pass | pass | pass | `ls data/frozen` finds nothing; the file is `[]`; `--out` refuses `data/frozen` |

\*No grid is written once repair fails.

Finish line:
- `uv sync --locked`: pass.
- `pytest`: 132 passed.
- `ozciv --help`: lists `grid`.
- `fetch`: not needed, because `data/raw/` is full.
- `grid --sweep` twice: exits 1 because of 28 and 32 km; 40 and 48 km are identical across the two runs.
- `npm run format:check`: pass.
- Fresh-clone pytest: a clone of `242b879` ran `uv sync --locked` and then pytest, and 132 passed. Its `data/raw/` holds only `manifest.json`.

Review (session rule 5):
- **Fixed:**
  - The solver's cost range at 28 km, which was the review's one Critical.
  - `null` landmass names; they are now `""`, so the file is integers and strings only.
  - The silhouette title.
  - The city-view margin, now exactly three hexes.
  - The connectivity check, which is now strict about `split_by_water`.
  - The pyproj network, now switched off in `ozciv grid`.
  - A guard on `--out` against `data/frozen`.
- **Left:**
  - Five functions are over 50 lines.
  - Ties between optimal flows depend on the pinned OR-Tools version. The lockfile pins it; keep it pinned.
  - Input hashes are recorded but not compared with `manifest.json`.

## Gotchas found this session
- OR-Tools min-cost flow returns `BAD_COST_RANGE` once the largest |cost| × nodes passes about 3.8×10¹⁸. A provably big enough "big M" overflows at 28 km (papercuts).
- Made-up test maps built from axis-aligned squares can't reach the 1% land invariant at many widths. Turning the map 17° fixed the tests (`test_grid_build.py`).
- One sweep takes about 10 minutes: the true-land overlay takes 66 s, and each width about 2 minutes. Run sweeps in the background.
- A heredoc-written Python edit turned `"\n"` into a real newline and broke `build.py` (papercuts again). Use the Edit tool for any string holding escapes.
