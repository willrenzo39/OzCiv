# HANDOFF — 2026-12-12 — session 7.0 (data-centre layer, planning): Renzo ruled "Don't build it"; recorded in PLAN §2.2

## State now

- **`main` is at `edc86e4`** (pull request 102). Tickets L1 to L8 are merged; no ticket is open.
- **This branch, `p7/7.0-datacentre-plan`,** cut from `main` at `edc86e4`: two commits, documents only. Not pushed.
- **Renzo's ruling of 2026-12-12 on the data-centre layer: "Don't build it".** It is recorded with its reasons, and what would reopen it, in `docs/PLAN.md` §2.2. No decision record, glossary term or ticket was written: nothing was built or locked. No source was ruled on under decision 0011.
- What the session checked before the ruling is outside the repo, in `C:\Users\RenzoWill\AppData\Roaming\Claude\side-session-notes\local_8e27c7c5-9d3e-4776-8c1a-77269ad5f3e4\p7.0-datacentre-findings.md`.
- The hand-off before this one is `docs/handoff-archive/2026-12-12-l8-gaps-ruled.md`.

## What this session ran

- `git switch -c p7/7.0-datacentre-plan` from `main` at `edc86e4`.
- A read of `public/data/points.v1.json` and `regions.v1.json`: 863 points; 34 hexes hold more than three markers, the most 14; Greater Sydney is 47 regions on 47 hexes; Ryde – Hunters Hill (12602) is one hex with a campus and a research facility.
- `get_usage`: 203,308 of 400,000 tokens, 51%, before question 1.
- `npx prettier --check docs/PLAN.md`: see the commit (docs/ is ignored by the format check).

## Not run / not verified

- No test, build, audit or format check: documents only.
- Nothing outside the repo was fetched. Every external figure in the research note is unchecked: the NSW counts (58 records, 42 base projects, 20 approved), the licence pages' wording, AEMO's figures and which PDF each is from, the NABERS unit, and whether the NSW register downloads with the honest client.
- `yields.config.json`'s rule for `campuses_and_facilities` was not read line by line. A new facility kind is believed to leave the frozen artifacts alone only if it is kept out of that quantity, out of installed generation and out of every badge and trait.

## Next session

1. On Renzo's word, push `p7/7.0-datacentre-plan` and open its pull request; Renzo merges.
2. Nothing else is queued. New work starts from Renzo.

Later, in its own Fable planning session: the playable game (PLAN §2.2) and the 2027 Census refresh (PLAN §14).

## Tier-tagged open items

- **Opus-ready:** the "Opus-ready, later" list in `docs/AUDIT.md` §10.
- **Still-needs-Fable:** nothing open.
- **Renzo-only:**
  1. The word to push `p7/7.0-datacentre-plan` and open its pull request; and the merge.
  2. Where `datacentre-layer-datasets-corrected-2026-12-11.md` lives: keep it outside the repo, move it under `docs/`, or delete it. It is untracked in the root and fails `npm run format:check` there. Untouched.
  3. Whether the research becomes a post. Nothing was drafted or posted.
  4. Carried from the last hand-off, unchanged: whether a folder at the grid metrics path is "missing" or "malformed"; the worktree `.claude/worktrees/dazzling-shamir-be8c00`; the 4.1 GB raw copy in an old scratchpad; AUDIT C3's two old commits; the `/handoff` hook's 1M countdown; twenty-two retro entries "proposed"; `tavrell-review`'s two uncut tickets; repository monitoring past the trigger in `docs/MAINTAINING.md`.

## Gotchas

- A planning session that reads PLAN, GLOSSARY and PHASES §1 whole, on top of this app's fixed load (about 67K tokens of tools, prompt, skills and memory), is at half the window before it asks anything. Read the sections named above.
- A new curated list is not bound by the pass mark until its name is added to the tuple in `scripts/ozciv/passmark.py` and `ozciv audit` is re-run (about 8 minutes, no fetch).
- In the main checkout, `npm run format:check` fails on the untracked root file. Check a change's formatting with `npx prettier --check <files>`; CI runs the whole-tree command.
- `ozciv build` refuses to write unless `reports/audit_pass.json` matches the data. Do not run `ozciv fetch` casually.
- `npm run test:e2e` serves the built `out/`: run `npm run build` first.
- A squash merge leaves the branch's commit outside `main`. Compare trees (`git diff --stat <branch> main`) to see the work is in.
