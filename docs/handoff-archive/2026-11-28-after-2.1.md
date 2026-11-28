# HANDOFF — 2026-11-28 — after session 2.1 and its 2.1b continuation (grid generator)

## State now
- The grid generator is built, test-first, on branch `p2/2.1-grid-generator`. PR #6 has the first commits. The 2.1b commit is local, and Renzo decides when it is pushed.
  - Code: `scripts/ozciv/hexmath.py` and `scripts/ozciv/grid/` (`inputs`, `landmask`, `seating`, `metrics`, `gridfile`, `build`, `contact`, `grid.schema.json`, an empty `overrides.json`).
  - CLI: `ozciv grid --width <km>` and `ozciv grid --sweep`.
- **All four widths (28, 32, 40, 48 km) pass every hard invariant.** Their grids, metrics and 13-view contact sheets are in `reports/grid/<w>/`, with `reports/grid/summary.md` on top.
- **2.1b applied Fable's ruling on Q1 (option a).** A leftover stray piece that touches no other region is kept, and its region is listed as split by water: Gascoyne (51102) at 28 km, and Gascoyne and Daly – Tiwi – West Arnhem (70203) at 32 km. A leftover stray that touches another region still exits non-zero. Ruling 13 in `docs/PHASES.md`, the glossary and PLAN §5.4 carry the ruling.
- **Q2 is confirmed** (PHASES 2.1, "Confirmed after the first sweep"). The summary now reports, per width, whether the capacity-1 arc cost was capped: yes at 28, 32 and 40 km, no at 48 km. The "every capacity-1 arc is used" assertion held at all four.
- **The ruling changed nothing that already passed.** The `grid.json` hashes at 40 and 48 km are the same as before 2.1b. Their `metrics.json` differs only by the new `capacity_one_cost_capped` key (checked key by key against the first commit).
- Dependencies are unchanged since 2.1: `ortools`, `rasterio`, `matplotlib`, `jsonschema`. `uvx pip-audit` on the lockfile found no known vulnerabilities.

## Frozen artifacts
| File | Hash | Frozen in |
|---|---|---|
| none yet; `data/frozen/` does not exist | | first freeze is `grid.v1.json` at 2.2 |

## Next session
**2.2 — Grid sign-off** (Fable, effort high). The kickoff is in `docs/PHASES.md` §4. Start with `reports/grid/summary.md`, then open the contact sheets in the reading order given there.

## Tier-tagged open items
- **Still-needs-Fable:**
  - **Session 2.2**, scope unchanged. Points to weigh from the sweep:
    - Soft-target misses at every width:
      - Seats not displaced outside the capital cities: 0.81, 0.79, 0.73 and 0.60 (28 to 48 km), against 0.97.
      - City displacement median: 1.56 at 32 km, 1.76 at 40 km and 1.92 at 48 km, against 1.5. 28 km meets it with 1.42.
      - City displacement p95: 3.57 at 48 km, against 3.5.
      - Adjacent within two meets the 0.85 target at every width, and land IoU is at least 0.974 everywhere.
    - Large regions beside enlarged clusters end up with one displaced hex: Shoalhaven, Baw Baw, Toowoomba, Geelong.
    - Unplaced landmasses of 200 km² or more are listed in each `metrics.json` as override candidates.
    - The `split_by_water` regions at 28 and 32 km, and how the map should show them.
  - Readiness passes for 3.1b and for 3.2 onward, as before. A ship-loop retro entry for session 2.1.
- **Opus-ready:**
  - Session 3.1a, once PR #6 is merged. It shares `scripts/uv.lock`.
- **Renzo-only:**
  1. Push the 2.1b commit to PR #6 when you're ready, then merge the PR.
  2. Items 2 to 9 from the earlier handoff still stand: the licence rule, FIRMS, Köppen, the retro fixes, the 28 km candidate, the two decision records, `ruff`, and the stale lines. See `docs/handoff-archive/2026-11-28-after-ship-loop-retrofit.md`.

## Gate status
Session 2.1 acceptance, for all four widths: **pass.**

| Check | 28 | 32 | 40 | 48 | Evidence |
|---|---|---|---|---|---|
| One region per land hex; every seated region has a hex | pass | pass | pass | pass | `metrics.json` `hard_invariants`; `gridfile.validate` on write |
| Connected per landmass, apart from split_by_water | pass | pass | pass | pass | `metrics.unexcused_splits` (independent piece count) is empty |
| Byte-identical over two runs | pass | pass | pass | pass | both 2.1b sweeps gave identical sha256 for all 8 files. `grid.json`: 28 `1552c272…`, 32 `25f33820…`, 40 `3ae38b0f…`, 48 `91051266…` |
| Hex land within 1% of true land | 1.0000 | 1.0002 | 1.0010 | 0.9998 | `land_area_ratio` |
| Every metric in metrics.json | pass | pass | pass | pass | `test_every_metric_of_the_ticket_is_in_metrics_json` plus the files |
| Summary and every contact-sheet view | pass | pass | pass | pass | `reports/grid/summary.md`; 52 PNGs, ≤ 1,600 px, ≤ 377 KB |
| `data/frozen/` untouched, `overrides.json` empty | pass | pass | pass | pass | `ls data/frozen` finds nothing; the file is `[]`; `--out` refuses `data/frozen` |

Finish line, after 2.1b:
- `uv sync --locked`: pass.
- `pytest`: 136 passed.
- `ozciv --help`: lists `grid`.
- `fetch`: not needed, because `data/raw/` is full.
- `grid --sweep` twice: both exit 0 and are byte-identical.
- `npm run format:check`: pass.
- The fresh-clone pytest is recorded in `task-progress.md`.

Review (session rule 5), from session 2.1:
- Quality, security and spec reviews ran as subagents, and their fixes are in.
- Codex's one finding on PR #6 is fixed: a failed width now also deletes its old PNGs.
- **Left:**
  - Five functions are over 50 lines.
  - Ties between optimal flows depend on the pinned OR-Tools version; keep it pinned.
  - Input hashes are recorded but not compared with `manifest.json`.

## Gotchas found this session
- OR-Tools min-cost flow returns `BAD_COST_RANGE` once the largest |cost| × nodes passes about 3.8×10¹⁸. The capacity-1 arc cost is capped below that (papercuts).
- Made-up test maps built from axis-aligned squares can't reach the 1% land invariant at many widths. Turning them 17° fixed it.
- One sweep takes about 10.5 minutes. Its log is buffered until the run ends, so wait for the exit, not for progress lines.
- A heredoc-written Python edit turned `"\n"` into a real newline. Use the Edit tool for any string holding escapes (papercuts).
