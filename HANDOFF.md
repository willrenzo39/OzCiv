# HANDOFF — 2026-11-28 — after the ship-loop retrofit (Phase 1 merged)

## State now
- Phase 1 is complete and merged. PRs #1, #2 and #3 are on `main` (`6077bba`); both CI checks passed on #3 and the Codex review found nothing.
- This pass was Fable, docs only, following `docs/ship-loop-retrofit-prompt.md`. No application code changed.
- Its edits are committed on branch `p1/1.3-ship-loop-retrofit`, cut from `origin/main`. The branch is not pushed; pushing and the PR wait for Renzo. Local `main` is behind `origin/main`.
- What the pass wrote:
  - `docs/GLOSSARY.md`: 46 terms added, a Sources and an Interface section, and ten more flagged ambiguities.
  - `docs/decisions/0002` to `0010`: decision records for D1 and D4 to D10, and for the honest-client rule. `0011` (data licence rule) is `proposed`.
  - `docs/retro.md`: seven ship-loop entries, all `proposed`.
  - `docs/PHASES.md`: session 2.1 and 3.1a tightened to Opus-ready; 2.2, 3.1b and 4.1 updated; a readiness table in §2; the Phase 1 gate marked passed.
  - `docs/PLAN.md`: drought removed, the A8 table corrected, decision-record links in §1, and a new §6.9 "What session 1.2 settled".
  - `docs/DATA_AUDIT.md`: one field note, "Readiness check before session 2.1".
- Checked in this pass against the files on disk: 17 of 17 manifest checksums; 340 SA3s with geometry; Census total 25,422,730; and the geometry figures in the field note. Not re-run, because no code changed: pytest, `ozciv audit` and the site checks.
- `ship-loop-retrofit-prompt.md` was moved from the repo root into `docs/`, as the first prompt was. Prettier flagged it at the root, which would have failed the format check.
- The previous handoff is in `docs/handoff-archive/2026-11-28-after-1.2.md`. Its "not pushed, no PR" line is out of date.

## Frozen artifacts
None yet. The first freeze is `data/frozen/grid.v1.json`, at session 2.2.

## Next session
**2.1 — Grid generator** · Opus · effort high. The kickoff is the default prompt in `docs/PHASES.md` §1; the spec is in §4.
- The tightened ticket is on this branch. Merge the branch first, then cut `p2/2.1-grid-generator` from `main`.
- It adds `ortools`, `rasterio`, `matplotlib` and `jsonschema`, all on PLAN §4.4.
- It runs four candidate widths (28, 32, 40, 48 km) and seats 336 regions, with Lord Howe Island as a provisional fourth inset region.

**4.1 — Visual direction** (Fable) can run at any time. It must finish before 3.1b.

## Tier-tagged open items
- **Opus-ready:**
  - Session 2.1, once this branch is merged.
  - Session 3.1a, once 2.1 is merged. It does not need the frozen grid.
- **Still-needs-Fable:**
  - Session 2.2, the grid gate. It now also rules on the four enlarged city groups outside the capital cities and places the inset hexes.
  - Session 4.1. It now also defines the terrain classes that 3.1b computes.
  - A readiness pass for 3.1b, after 2.2 and 4.1. It still needs an out-of-scope list and a finish line.
  - A readiness pass for 3.2 onward, each before it starts. None of those has been checked.
  - A retro entry after each build session hands off.
- **Renzo-only:**
  1. **This branch.** It is committed and not pushed. Say the word and it is pushed and opened as a PR for you to merge. It is docs only.
  2. **Lord Howe Island.** It is a region 564 km offshore, and seating cannot reach it. Recommended: a fourth inset hex. The alternative is a forced-land hex at its true position, which widens the map about 13%. Needed before 2.2 can freeze the grid. See `docs/decisions/0006-off-map-inset-hexes.md`.
  3. **Data licence rule** (`docs/decisions/0011-data-licence-rule.md`, proposed). Recommended: accept. It is the test for items 4 and 5.
  4. **NASA FIRMS (C2).** Recommended: cut it. No layer or metric in PLAN §8 uses fire hotspots. Otherwise, read its terms in a browser; nothing built from it ships until then.
  5. **BOM Köppen (B9).** Read https://www.bom.gov.au/other/copyright.shtml in a browser and check it against the licence rule. Then download the Köppen 1991–2020 NetCDF by hand before session 3.1b.
  6. **Retro fixes.** Seven are proposed in `docs/retro.md`. Approve or reject each; none is committed.
  7. **The 28 km candidate.** Session 2.1 runs it in addition to D3's 32, 40 and 48 km. Say no to drop it.
  8. **Two decision records to read.** `0009` (tone): its reason is new wording, because PLAN §2.3 gave none. `0010` (honest client): it was in the plan but was never a numbered decision.
  9. **`ruff` for the pipeline.** The ship-loop finish line is tests, lint and typecheck, and the Python side has tests only. `ruff` is not on PLAN §4.4. Recommended: approve it as a dev dependency; a small Opus chore then adds it with a CI step.
  10. **Two stale lines.** `CLAUDE.md` still says pushing derived data waits for session 1.2; only Köppen and FIRMS wait now. PHASES §1 rule 3 asks for three retro lines, and the ship-loop template is longer. Both are rule text, so they are left for your yes.

## Gate status
- **Phase 1 → 2 gate: pass**, 2026-11-28. Session 1.2 is merged with both checks passing. The manifest, geometry count and Census total were re-checked in this pass. The rulings table has 22 rows. No decision was overturned.
- **Session 2.1 against the ship-loop checklist: pass.** Terms defined; decisions recorded; user stories, out of scope, finish line and blocked-by written; UI none; type AFK. Seventeen rulings fill the places where PLAN §5 was silent.
- **Session 3.1a against the checklist: pass**, with twelve rulings and a metric definition for every ABS-based metric. The reviewer confirmed against the raw files that every Census column the definitions need exists.
- **Independent check.** Two Opus subagents read the two tickets cold, as the builder would. They found twelve gaps in 2.1 and about a dozen in 3.1a; one was a design choice (the grid file's schema) and the rest were contradictions or under-specified steps. All were closed in the tickets. The tickets were not re-read by a fresh agent after those fixes.
- **Session 3.1b: not ready.** Blocked by 2.2, 4.1 and items 4 and 5 above.

## Gotchas found this session
- PLAN §5.4 estimated that half the regions are smaller than a hex. Measured: 64% at 40 km, and 35 of them are outside the capital cities. Details are in the DATA_AUDIT field note.
- CI's "Site" job runs Prettier over the repo root. Session 2.1 must add `reports/` to `.prettierignore`.
- Bash-tool heredocs with nested quotes failed again. Write edit scripts to the scratchpad with the Write tool and run them (papercuts log).
