# HANDOFF — 2026-12-27 — the Fable review of docs/GAME.md is done; two questions wait on Renzo, then the throwaway simulation

## State now

- **`main` holds ticket L9** (pull request 104, branch `l9-missing-and-first-stage`, cut from `main` at `9c0f26a`). Tickets L1 to L9 are merged; no ticket is open.
- **The current branch is `p8/8.0-game-grill`,** cut from `main` at `9c0f26a`, with `main` at `2ec0fa2` merged in on 2026-12-27. Session 8.0, the grill for the playable game, is finished: Renzo answered Q1 to Q31 and confirmed `docs/GAME.md`. Documents only. The commit that adds GAME.md is not pushed; no pull request yet.
- **The Fable review of GAME.md ran on 2026-12-27,** on the same branch, documents only, not pushed. It ruled on seven of the eight gaps and on what else a builder would have had to guess, made the four simulation checks exact and added four (GAME.md sections 9 and 11). It argued from the rules and measured the board from `public/data/`; it ran no simulation, so every claim about how the game plays is unproven until the simulation runs.
- **Two questions wait on Renzo** (GAME.md section 10). R1: is the score measured at turn 20 only (Q11) or as the average of the 20 turns? The review recommends the average, because otherwise almost nothing rewards serving people sooner. R2: what the seed's starting position is. The review recommends no home place and some routes already built. They were asked in the review session; an answer given there is written into GAME.md, ADR-0016 and this file.
- L9 is not in `docs/PHASES.md`. Its spec is outside the repo: `C:\Users\RenzoWill\Documents\spikes\OzCiv-L9-spec.md`.
- **E1:** `panel.ts` sets `missing` (true or false) on every row; `compare.ts` carries it to each side; `MetricRow` and `CompareView` read it and compare no words.
- **E2:** `FIRST_STAGE` and `REST` are in `tests/size-lib.mjs`, and `tests/size.mjs` imports them. They are still a copy of `src/lib/data.ts`'s lists, because plain Node cannot run that file; a unit test fails if they differ.
- The hand-off before this one is `docs/handoff-archive/2026-12-12-after-7.0-datacentre-ruled.md`.

## What the L9 session ran

- A throwaway test (deleted, never committed) rendered `MetricRow` for all 9,860 rows and `CompareBody` for each of the 340 regions against the next, before and after the change: the same sha256, `6b935e2d…e3b5`.
- Seven planted faults, each restored byte for byte: three missing rows set to false, one present row set to true, `compare.ts` always false, `"map"` dropped from `data.ts`'s first stage, `"map"` repeated in `REST`. Each turned its own new test red and no other new test.
- Three review agents on the code commit `4b40e36` (standards, security, spec): no Critical or Warning, no spec gap or mismatch. One comment in `size-lib.mjs` was made clearer.
- On `4b40e36`, in this order, each exit 0: `format:check`, `lint`, `typecheck`, `npm test` (501 passed), `build`, `size` (first load 179.7 KB, first stage 67.5 KB), `test:e2e` (452 passed, 364 skipped). The only code change after that is the comment in `size-lib.mjs`; the rerun on the final commit is printed in the session, not here.

## Not run / not verified

- The reviewers read the code, not the documents written after it.
- Beyond the spec: one more test, in `compare.test.ts`, that each side carries its own panel's field.
- The render hash covers closed rows only: a row's open source note was not rendered. L9 did not touch that code.
- `npm run perf`, `npm run lighthouse`, `npm run shots` and the Python tests: not run; nothing they measure was meant to change.

## Next session

1. Renzo answers R1 and R2 (GAME.md section 10) if he has not yet. Then, when he starts it: the throwaway simulation, outside the repo, against the eight checks in GAME.md section 9. No screen before it passes. Read GAME.md whole; the answers below are the record of the grill.
   - **Measured by the review, 2026-12-27** (scripts not kept): with capital yields rounded and distances from the city-centre hexes, the cheapest network is 722 hexes, not 717, and its longest route is 35. If each supply's need equals the board's supply, 117 of 157 places are fully served before any move and the score starts at 31.2%.
   - **Settled 2026-12-12:**
     - Q1 player: Renzo.
     - Q2 session: a strategy challenge of 20 to 30 minutes with an end, built so it can run longer or lean towards learning later.
     - Q3 loop: Connect. Invest in regions or link them, with hex distance as the cost.
     - Q4 winning: beat a par score, no computer opponent.
   - **Settled 2026-12-27:**
     - Q5 static: yes. No accounts and no LLM at runtime.
     - Q6 role: a national planner.
     - Q7 what changes between games: a seed.
     - Q8 score: people served. The share of Australians whose place can reach enough Food, Production and Science through links.
     - Q9 board: 162 places, the 154 regions outside the capitals plus each of the eight capitals as one place. Needs a new rule for combining a capital's regional yields.
     - Q10 real figures: they set each place's starting position. The game changes its own copy, marked as game values; the sourced figures never change.
     - Q11 end: a fixed 20 turns. Par is a score at turn 20.
     - Q12 home: this repo and site, on its own page such as `/play`, with game code kept out of the map's first load.
     - Q13 supply: used up. Each place supplies a limited amount, and needs grow with population. Reason, measured 2026-12-27: the eight capitals hold 67.9% of the people and most have strong suppliers within a few hexes, so reach alone wins in a few turns.
     - Q14 links: a network; supply flows along any chain. Paid once, cost equal to hex distance, a sea crossing costs extra.
     - Q15 money: a fixed amount each turn plus income from fully served places, based on their Gold yield. The fixed part stays the larger share for most of the game.
     - Q16 investing: raises one yield at one place by 1, up to 10; each step costs more than the last. No named projects.
     - Q17 seed: sets the start, and when and where disasters strike (a higher Hazard yield is hit more often). One turn's warning; a disaster cuts a place's supply and links for two turns.
     - Q18 par: a simple built-in planner plays the same seed in the browser; its final score is par. The player sees only its score.
     - Q19 partly served: yes. A place counts by its scarcest supply. Income (Q15) still comes only from fully served places.
     - Q20 short supply: the game shares it out, nearest linked place first.
     - Q21 a turn: anything the player can afford, then End turn. Unspent money carries over.
     - Q22 left off the board, and the page says so: Lord Howe, Christmas, Cocos (Keeling) and Norfolk islands (insets, so their hex distances are false) and Illawarra Catchment Reserve (5 people, no yields). **The board is 157 places, not Q9's 162.**
     - Q23 a capital: its regions' yields averaged by population; links measured from one fixed hex in the city centre.
     - Q24 devices: desktop first. A phone gets a note that the game needs a bigger screen.
     - Q25 saving: the game saves itself in the browser and the seed is in the address. No share card. The About page must mention the saved game.
     - Q26 first version leaves out sound, a tutorial, named projects, longer games, a learning mode and share cards. A throwaway simulation tests the rules before any screen is built.
     - Q27 words: the game gets its own (place, route, supply, need, served, game yield).
     - Q28 disasters: a "disruption" with no type, said to come from the seed.
     - Q29 access: a short rules panel, and a list of places where every action works by keyboard and screen reader.
     - Q30 written down: `docs/GAME.md`, ADR-0016, the glossary's "Game" section and a pointer from PLAN §2.2. Then a Fable review.
     - Q31 simulation: four checks over 100 seeds, listed in GAME.md §9.

Later, in its own Fable planning session: the 2027 Census refresh (PLAN §14).

## Tier-tagged open items

- **Opus-ready:** the "Opus-ready, later" list in `docs/AUDIT.md` §10, now without E1 and E2.
- **Still-needs-Fable:** nothing open. If a simulation check still fails after the numbers are changed, the rule goes back to Renzo (GAME.md section 9).
- **Renzo-only:**
  0. R1 and R2 in GAME.md section 10.
  1. Whether the data-centre research becomes a post. Nothing was drafted or posted.
  2. Carried from the last hand-off and not re-checked, except where noted: whether a folder at the grid metrics path is "missing" or "malformed"; the 4.1 GB raw copy in an old scratchpad; AUDIT C3's two old commits; the `/handoff` hook's 1M countdown; twenty-three retro entries "proposed" (counted today, with L9's); `tavrell-review`'s two uncut tickets; repository monitoring past the trigger in `docs/MAINTAINING.md`. The worktree `dazzling-shamir-be8c00` is no longer in `git worktree list`.

## Gotchas

- A planning session that reads PLAN, GLOSSARY and PHASES §1 whole, on top of this app's fixed load (about 67K tokens of tools, prompt, skills and memory), is at half the window before it asks anything. Read only the PLAN sections the task needs.
- Vitest hides console output here: a throwaway test that measures something writes its result to a file outside the repo.
- `missing` defaults to false in `panel.ts`'s `emptyRow`. A new kind of missing row must set it to true; the all-regions test catches a miss only if the committed data has such a row.
- `ozciv build` refuses to write unless `reports/audit_pass.json` matches the data. Do not run `ozciv fetch` casually.
- `npm run test:e2e` serves the built `out/`: run `npm run build` first.
- A squash merge leaves the branch's commit outside `main`. Compare trees (`git diff --stat <branch> main`) to see the work is in.
