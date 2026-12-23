# HANDOFF — 2026-12-12 — session 7.0 (data-centre layer, planning): Renzo ruled "Don't build it"; recorded in PLAN §2.2; state updated 2026-12-23

## State now

- **`main` is at `9c0f26a`** (pull request 103). Tickets L1 to L8 are merged; no ticket is open.
- **Session 7.0's branch, `p7/7.0-datacentre-plan`,** is merged: four commits, documents only, squashed into `9c0f26a` on 2026-12-12.
- **The current branch is `p8/8.0-game-grill`,** cut from `main` at `9c0f26a`. Session 8.0, the grill for the playable game, has started; none of its work was committed. Not pushed.
- **Renzo's ruling of 2026-12-12 on the data-centre layer: "Don't build it".** It is recorded with its reasons, and what would reopen it, in `docs/PLAN.md` §2.2. No decision record, glossary term or ticket was written: nothing was built or locked. No source was ruled on under decision 0011.
- What the session checked before the ruling is outside the repo, in `C:\Users\RenzoWill\AppData\Roaming\Claude\side-session-notes\local_8e27c7c5-9d3e-4776-8c1a-77269ad5f3e4\p7.0-datacentre-findings.md`.
- The hand-off before this one is `docs/handoff-archive/2026-12-12-l8-gaps-ruled.md`.

## What this session ran

- `git switch -c p7/7.0-datacentre-plan` from `main` at `edc86e4`.
- A read of `public/data/points.v1.json` and `regions.v1.json`: 863 points; 34 hexes hold more than three markers, the most 14; Greater Sydney is 47 regions on 47 hexes; Ryde – Hunters Hill (12602) is one hex with a campus and a research facility.
- `get_usage`: 203,308 of 400,000 tokens, 51%, before question 1.

## Not run / not verified

- No test, build, audit or format check: documents only.
- Nothing outside the repo was fetched. Every external figure in the research note is unchecked: the NSW counts (58 records, 42 base projects, 20 approved), the licence pages' wording, AEMO's figures and which PDF each is from, the NABERS unit, and whether the NSW register downloads with the honest client.
- `yields.config.json`'s rule for `campuses_and_facilities` was not read line by line. A new facility kind is believed to leave the frozen artifacts alone only if it is kept out of that quantity, out of installed generation and out of every badge and trait.

## Next session

1. [x] `p7/7.0-datacentre-plan` pushed and merged (pull request 103).
2. Carry on session 8.0 on `p8/8.0-game-grill`: the planning grill for the playable game (PLAN §2.2). It started on 2026-12-12, in the archived session "OzCiv planning: the playable game, first grill".
   - **Settled 2026-12-12:**
     - Q1 player: Renzo.
     - Q2 session: a strategy challenge of 20 to 30 minutes with an end, built so it can run longer or lean towards learning later.
     - Q3 loop: Connect. Invest in regions or link them, with hex distance as the cost.
     - Q4 winning: beat a par score, no computer opponent.
   - **Still open, waiting on Renzo:**
     - Q5: keep it static, with no accounts and no LLM at runtime? Recommended: yes.
     - Q6: the player's role. Recommended: a national planner.
     - Q7: what changes between games. Recommended: a seed.

Later, in its own Fable planning session: the 2027 Census refresh (PLAN §14).

## Tier-tagged open items

- **Opus-ready:** the "Opus-ready, later" list in `docs/AUDIT.md` §10.
- **Still-needs-Fable:** nothing open.
- **Renzo-only:**
  1. [x] The word to push `p7/7.0-datacentre-plan`, and the merge: done 2026-12-12 (pull request 103).
  2. Nothing to do: on Renzo's word of 2026-12-12 the research note was moved out of the repo, to `C:\Users\RenzoWill\Documents\spikes\ozciv-datacentre-layer\datacentre-layer-datasets-corrected-2026-12-11.md` (same sha256 before and after). PLAN §2.2 describes it by date, not by path.
  3. Whether the research becomes a post. Nothing was drafted or posted.
  4. Carried from the last hand-off: whether a folder at the grid metrics path is "missing" or "malformed"; the 4.1 GB raw copy in an old scratchpad; AUDIT C3's two old commits; the `/handoff` hook's 1M countdown; twenty-two retro entries "proposed"; `tavrell-review`'s two uncut tickets; repository monitoring past the trigger in `docs/MAINTAINING.md`.

## Gotchas

- A planning session that reads PLAN, GLOSSARY and PHASES §1 whole, on top of this app's fixed load (about 67K tokens of tools, prompt, skills and memory), is at half the window before it asks anything. Read the sections named above.
- A new curated list is not bound by the pass mark until its name is added to the tuple in `scripts/ozciv/passmark.py` and `ozciv audit` is re-run (about 8 minutes, no fetch).
- `npm run format:check` passes in the main checkout (run 2026-12-23): the root file that was its one failure has been moved out.
- `ozciv build` refuses to write unless `reports/audit_pass.json` matches the data. Do not run `ozciv fetch` casually.
- `npm run test:e2e` serves the built `out/`: run `npm run build` first.
- A squash merge leaves the branch's commit outside `main`. Compare trees (`git diff --stat <branch> main`) to see the work is in.
