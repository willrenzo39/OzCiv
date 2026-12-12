# HANDOFF — 2026-12-12 — session 7.0 (data-centre layer, planning): reading done, grill at question 1, nothing decided

## State now

- **`main` is at `edc86e4`** (pull request 102). Tickets L1 to L8 are merged; no ticket is open.
- **This branch, `p7/7.0-datacentre-plan`,** cut from `main` at `edc86e4`: one commit, documents only (this hand-off, the archived one, one retro entry). Not pushed.
- **Nothing is decided about the data-centre layer.** PLAN, GLOSSARY, `docs/decisions/` and the tickets in PHASES are untouched. No code was written.
- The session read the hand-off, PLAN, GLOSSARY, decision 0011, the research note, `ci.yml`, `package.json`, the points schema, `passmark.py` and the shipped points file, then stopped: the context gauge (`get_usage`) read **51% of 400K** before the first question was asked.
- **What was checked is in the shared notes folder**, outside the repo: `C:\Users\RenzoWill\AppData\Roaming\Claude\side-session-notes\local_8e27c7c5-9d3e-4776-8c1a-77269ad5f3e4\p7.0-datacentre-findings.md`. It holds the note's repo claims checked against the files, what the layer meets in the product, what CI and the pass mark hold a new slice to, the figures that could not be checked, and the grill agenda of nine questions with a recommendation for each.
- The hand-off before this one is `docs/handoff-archive/2026-12-12-l8-gaps-ruled.md`.

## Question 1, asked of Renzo on 2026-12-12, not answered

Who is the layer for, and what one true thing should a visitor learn from it? The planning session's recommendation is **not to build it as the note scopes it**, for five reasons read from the repo:

1. Markers show at city zoom only (DESIGN §3.1), and the note's sources place projects in NSW only: at national and state zoom the layer shows nothing, and at city zoom seven states are blank.
2. Every facility kind today is something that exists. An approved project may never be built (the note's own AEMO figure: 36% of developing projects cancelled in the 2025 ESOO).
3. A planning register changes weekly; PLAN §2.2 puts live data out of scope and nobody is named to refresh a stage.
4. Sydney's districts are one hex each and a hex shows three markers then "+n": Ryde would read "+8".
5. AEMO's figures attach to no region, and the product has no national or state panel; PLAN §6.6 already turned AEMO down as eastern-market only.

The three answers offered: don't build it (write the finding up as a post); build the NSW planning layer anyway, named as a NSW planning pipeline; or wait for a national list of operating sites under a licence that passes 0011.

## What this session ran

- `git switch -c p7/7.0-datacentre-plan` from `main` at `edc86e4`.
- A read of `public/data/points.v1.json` and `regions.v1.json`: 863 points; 34 hexes hold more than three markers, the most 14; Greater Sydney is 47 regions on 47 hexes; Ryde – Hunters Hill (12602) is one hex with a campus and a research facility.
- `get_usage`: 203,308 of 400,000 tokens, 51%.

## Not run / not verified

- No test, build, audit or format check: documents only.
- Nothing outside the repo was fetched. Every external figure in the research note is unchecked: the NSW counts (58 records, 42 base projects, 20 approved), the licence pages' wording, AEMO's figures and which PDF each is from, the NABERS unit, and whether the NSW register downloads with the honest client.
- `yields.config.json`'s rule for `campuses_and_facilities` was not read line by line. A new facility kind is believed to leave the frozen artifacts alone only if it is kept out of that quantity, out of installed generation and out of every badge and trait.
- The stage-2 readiness lines (ship-loop `READINESS.md`) were read but no ticket exists to hold to them.

## Next session

Session 7.0 continued, **Fable**, effort high, fresh session:

```
Read HANDOFF.md, then the findings note it names, docs/PHASES.md §1 and docs/decisions/0011.
Renzo's answer to question 1 is: <paste>. Carry on the grill from question 2 of the note's agenda
(skip the questions his answer closes), one question at a time, then ship-loop stage 2.
Read PLAN §2, §4, §6 and §7 only, GLOSSARY "Sources" and "Points" only. Branch p7/7.0-datacentre-plan exists.
```

If the answer is "don't build it", stage 2 is short: one line in PLAN §2.2 or §14 recording the ruling with its date and reasons, rulings for the sources Renzo wants on record, and where the research note goes.

## Tier-tagged open items

- **Opus-ready:** the "Opus-ready, later" list in `docs/AUDIT.md` §10. Nothing from this session.
- **Still-needs-Fable:**
  1. The rest of the grill and stage 2 for the data-centre layer, once Renzo answers question 1.
- **Renzo-only:**
  1. The answer to question 1 above.
  2. If the layer goes ahead: a ruling under decision 0011 for each source (NSW register, AEMO, NABERS, OpenStreetMap, Data Center Atlas), and whether a session may fetch the NSW and AEMO copyright pages and the register with the honest client to check them.
  3. Where `datacentre-layer-datasets-corrected-2026-12-11.md` lives. It is untracked in the root and fails `npm run format:check` there. Untouched.
  4. The word to push `p7/7.0-datacentre-plan`, when there is something on it worth a pull request.
  5. Carried from the last hand-off, unchanged: whether a folder at the grid metrics path is "missing" or "malformed"; the worktree `.claude/worktrees/dazzling-shamir-be8c00`; stale local branches (only `main` and this branch exist locally now); the 4.1 GB raw copy in an old scratchpad; AUDIT C3's two old commits; the `/handoff` hook's 1M countdown; twenty-two retro entries "proposed"; `tavrell-review`'s two uncut tickets; repository monitoring past the trigger in `docs/MAINTAINING.md`.

## Gotchas

- A planning session that reads PLAN, GLOSSARY and PHASES §1 whole, on top of this app's fixed load (about 67K tokens of tools, prompt, skills and memory), is at half the window before it asks anything. Read the sections named above.
- A new curated list is not bound by the pass mark until its name is added to the tuple in `scripts/ozciv/passmark.py` and `ozciv audit` is re-run (about 8 minutes, no fetch).
- In the main checkout, `npm run format:check` fails on the untracked root file. Check a change's formatting with `npx prettier --check <files>`; CI runs the whole-tree command.
- `ozciv build` refuses to write unless `reports/audit_pass.json` matches the data. Do not run `ozciv fetch` casually.
- `npm run test:e2e` serves the built `out/`: run `npm run build` first.
- A squash merge leaves the branch's commit outside `main`. Compare trees (`git diff --stat <branch> main`) to see the work is in.
