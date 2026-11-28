# HANDOFF — 2026-11-28 — after the 3.1b readiness pass (Fable)

## State now
- **The old session 3.1b is now five tickets**, 3.1b to 3.1f, in `docs/PHASES.md` §5. No code changed in this pass.

  | Session | What | Waits for |
  |---|---|---|
  | 3.1b | Curated lists: wonders, universities, research facilities | Nothing |
  | 3.1c | Hazards and facilities, by region | 3.1b |
  | 3.1d | The distribution report for the 3.2 gate | 3.1c |
  | 3.1e | Per-hex hazards, and the hex each point is drawn on | 3.1c |
  | 3.1f | Terrain | 3.1e, and three files from Renzo |

  Session 3.2 needs 3.1d only. Session 3.3 needs 3.1e, 3.1f and 3.2.
- **Every Tier B source was read before its rule was written**, in memory, with the honest client. Two labels would have been false as planned:
  - *Cyclones.* Counting every track segment gives Alice Springs 28 storms since 1980; most of a track is a tropical low. A storm now counts only where its wind was 34 knots or more: Alice Springs has 3.
  - *Black Summer.* The national fire extent for 2019–20 covers 409,537 km², and 280,664 km² of it is the north's yearly savanna burning. Only fire south of 20°S counts.
- **Every acceptance check has an expected value measured outside the builder's code**, and names a mistake that makes it fail.
- **Two independent reads as the builder.** The first said "not yet" for both tickets of the first draft, with eight blocking findings. The second found none in any of the five.
- **Decided by Renzo on 2026-11-28:** FIRMS (C2) is cut from version 1; the forest raster is unpacked by hand, and no Deflate64 package is added.
- **Docs:** PHASES (the five tickets, the readiness table, "Carried from the 3.1b readiness pass"); PLAN §4.2, §6, §7, §8, §9; the glossary (three terms and one flag); DESIGN.md (labels, the stale 3.1b mentions, check 1 of §4.4 loosened by one); ADR-0010, 0011 and 0013 (one line each); `data/curated/source_rulings.csv`; five DATA_AUDIT field notes; the retro.
- Branch `p3/3.1b-readiness`, cut from `main` at `a558fc6`. Committed. Not pushed. The previous handoff is `docs/handoff-archive/2026-11-28-after-4.1.md`.

## Frozen artifacts
| File | Hash (sha256) | Frozen in |
|---|---|---|
| `data/frozen/grid.v1.json` | `b90e3f54a1ff5cda50a8516a0976d55deb3cdb3b6d9113812be2edea3ef670a3` | session 2.2, 2026-11-28 |

Nothing under `data/frozen/` was touched.

## Next session
**3.1b — Curated lists** (Opus, effort low). The kickoff is the default prompt in `docs/PHASES.md` §1. Read the short section "Sessions 3.1b to 3.1f — what changed in the readiness pass" above the ticket: it defines `regions`, `grid` and `tables` for all five.

Then 3.1c, then 3.1d, then **3.2** (Fable). 3.1e can run any time after 3.1c. 3.1f runs after 3.1e, once Renzo's files are on disk.

## Tier-tagged open items
- **Renzo-only:**
  1. **This branch.** Push `p3/3.1b-readiness`, open the PR and merge it. Session 3.1b starts from `main`.
  2. **Rulings you may want to overrule.** They are Fable's, made in this pass, and each is one constant or one table:
     - the fire limit at 20°S (3.1c, ruling 10);
     - the 34-knot rule for cyclones (3.1c, ruling 8);
     - the 23 research facilities, written from memory (3.1b, ruling 6);
     - wonder descriptions are not written by a builder: Fable writes them in the 5.1 readiness pass.
  3. **Three files for 3.1f.** Nothing waits for them until then.
     - The Bureau's two Köppen grids for 1991–2020, "major zones" and "minor zones" (product IDCJCM0006), saved under their own names in `data/raw/b9-koppen-climate/`.
     - The whole of `geo_tiff.zip` unpacked into `data/raw/b9-forests/`. Use 7-Zip or Explorer, not Windows `tar`.
  4. **The Bureau's terms.** Decide whether the page's CC BY statement covers the grid. It no longer blocks the terrain session. It blocks the terrain export in session 3.3.
  5. **Salt lakes.** Only Kati Thanda–Lake Eyre is drawn. The default is to leave the others out.
  6. **Still open from earlier handoffs:** the data licence rule (`docs/decisions/0011-data-licence-rule.md`, proposed); eleven proposed retro fixes in `docs/retro.md`; `ruff` as a dev dependency; two stale lines of rule text (`CLAUDE.md` on pushing derived data, PHASES §1 rule 3); decision records 0009 and 0010 to read; a proposed line for the project `CLAUDE.md`: "**Look**: `docs/DESIGN.md` is the spec for appearance, the panel and terrain; `design/` holds the reference mock and share card."
- **Opus-ready:**
  - Session 3.1b now; 3.1c, 3.1d, 3.1e and 3.1f as each one's predecessor merges.
  - A test that pins `grid.v1.json`'s hash and schema (carried from 2.2).
  - Check the fifteen landmass names against the gazetteer, and after 3.1b any wonder name left without a gazetteer link (Sonnet, needs the web).
  - Still open from the 2.1 review: five functions over 50 lines; input hashes not compared with `manifest.json`.
  - `ozciv audit` takes about 3 minutes; `pyarrow` is approved for a cache if the wait matters.
- **Still-needs-Fable:**
  - Session 3.2, after 3.1d. PHASES "Carried from the 3.1b readiness pass" lists what it must look at: the coastal rule, the research facilities, and the rulings above. Still waiting from 3.1a: whether near-empty regions show published medians; the long tails; the 100 threshold.
  - Readiness passes for 3.3 onward. The 5.1 pass writes the 40 wonder descriptions.
  - A ship-loop retro entry after each build session.
  - A short look if 3.1f fails DESIGN.md §4.4 check 3 (climate codes) or check 5 (forest threshold). Check 5 was never measured and is the likeliest stop.
  - Compare mode is specified in words only (DESIGN.md §5.7), and search results not at all.
  - A fidelity pass after 4.2, only if Renzo's comparison with the mock says the build reads wrong.

## Gate status
Readiness of sessions 3.1b to 3.1f: **pass**.

| Check | Result | Evidence |
|---|---|---|
| Each ticket against the ship-loop pre-build checklist | pass for all five | The tickets in PHASES §5: user stories, out of scope, rulings, finish line, acceptance |
| A fresh agent could build each ticket without asking | pass | Second independent read as the builder: no blocking finding in any of the five. Its smaller findings were then closed in the tickets; that last round of edits was not read again |
| Every expected value comes from outside the code under test | pass | Measured by scratch scripts in this pass. The reviewer re-derived every 3.1d number, every hex id in 3.1e and the counts in all five, and they match |
| `pytest` | 179 passed | this session, after the rulings file changed |
| `ozciv audit` | exit 0 | this session, after the rulings file changed |
| `npm run format:check` | pass | this session |

## Gotchas found this session
- `docs/` and `reports/` are in `.prettierignore`, so the format check does not cover them.
- The rulings table in `DATA_AUDIT.md` is generated from `data/curated/source_rulings.csv`. Change the CSV, then run `ozciv audit`.
- A plain distance from 340 full-size regions to the whole coast did not finish in five minutes. An index of the coast cut into pieces took twelve seconds.
- A tolerance that is guessed is a check that fails correct code. The first draft allowed 5% between per-hex and per-region fire; the real gap was 15%, because displaced Sydney hexes sit on burnt ground at Wollemi.
- Session 4.1's scratch scripts are not in the repo. The elevation address in the 3.1f ticket was recovered from that session's transcript.
- `docs/PHASES.md` is now about 1,140 lines. A session reads its own ticket and the short section above 3.1b, not the whole file.
- This pass ran to about 62% of its context, past the 50% handoff line.
