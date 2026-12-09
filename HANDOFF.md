# HANDOFF — 2026-12-09 — L4's open ruling settled (ruling 8); L4 still not ready

## State now

- **`main` is at `067c84e`** (pull request 82, tickets L3 and L4 cut). The site is live at https://oz-civ.vercel.app. Each merge to `main` is a production deploy.
- **This branch, `p6/6.4-l4-ruling`**, cut from `main` at `067c84e`, is documents only and is not pushed. It changes `docs/PHASES.md` (ruling 8 under ticket L4, the ticket's "Measured" list, its row in the table), `docs/GLOSSARY.md` ("Pass mark") and this file. The push and the pull request wait for Renzo's word.
- **Ticket L4's open ruling is settled: ruling 8**, written under the ticket's readiness line. The pass mark keeps its four table hashes and gains nine: the manifest's, one over the manifest's files as they are on disk, and one for each of seven committed files the audit reads.
- **Ticket L4 is still not Opus-ready.** Ruling 8 is not folded into rulings 2 to 7, the out-of-scope list and rows 1 to 8, which still describe a mark of five keys. The list of what is left is the last part of ruling 8.
- **L1 and L3 are unchanged and Opus-ready.** The order is L1, then L4; L3 at any time.
- The email to NCEI is drafted, in the shared notes folder (`two-tickets-handover.md`), not in the repository. Nothing was sent.
- The hand-off before this one is in the history of this file at `067c84e`.

## What ruling 8 rests on

Measured on 2026-12-09 on `main` at `067c84e`, by scripts that write to a temporary folder only. `git status` was clean after each run. The scripts and their output are in the shared notes folder, under `l4-ruling/`.

- **The gap is real.** On a copy of the raw files, one Census row with no region was changed (G01, code 19999, `Tot_P_P` 11,371 to 31,371) and the manifest's entry rewritten as a completed fetch writes it. The audit failed (Census total +0.0784%, outside the tolerance; the bridge check failed). All four hashes came out unchanged. The build on the same files returned no failure and wrote nine files; only `sources.v1.json` differed from the committed one.
- **It is wider than the review found** (read in the code): the build also reads every source's parse, the SA2 rows and the population grid, none of which the four hashes cover.
- **The manifest's hash alone is not enough** (read in `fetch.py`): the manifest is written once, after every download has succeeded, so a fetch that fails part way leaves new files beside the old manifest. And the audit reads seven committed files that no hash covered.
- **Today the disk and the manifest agree**: each of the 29 files has the sha256 the manifest records. Hashing them took 3.8 seconds with the files in memory.
- **Row 7's premise holds**: today's build gives the nine committed site files byte for byte.
- **Row 8's premise holds**: an audit failed by one spot value changes no committed file but the three Grid lines that L1 covers; its four hashes are ruling 7's.

## What was not verified

- Ruling 8 was written when the session was past its hand-off line (see "Context"). The ticket was not rewritten, and no read of the whole ticket as the builder was finished. What was checked is listed in ruling 8, item 3 of "What is left".
- That a changed SA2 row or population grid changes a site file with the four hashes unchanged: read in the code, not shown by a run.
- Hashing the raw files cold. Whether GDAL reads any of the eleven files in `data/raw/b9-forests/` that the manifest does not list.
- The commands through `cli.py` (exit codes, the build's messages): the ticket's code does not exist yet.
- Carried: the card X drew for the thread, and its text as posted; whether a cloud thread in `tavrell-review` loads the root `CLAUDE.md`; WMO's list of countries' conditions on commercial re-export; the Bureau of Meteorology's terms for its cyclone database.

## Next session

In order:

1. A fresh planning session (Fable) does "What is left before L4 is Opus-ready" at the end of ruling 8: fold the ruling into the ticket, rewrite rows 1 to 4 and 6, add the new rows, then read the ticket once as the builder. It reads its gauge before it opens `audit.py` or `export.py` again: ruling 8 holds what those files say, so it should not need them whole.
2. Ticket L1's build session (Opus), on Renzo's word. Then L4's, after L1 is merged and step 1 is done. L3's at any time.
3. When Renzo has sent the email to NCEI, record the date in `docs/decisions/0011-data-licence-rule.md`, and the address it went to.
4. When Renzo gives the X thread's link and date, record the thread as posted in `docs/launch/x-thread.md`. Looking at the card X drew needs a browser, and is done only if his own message asks for one.

Later work that needs its own Fable planning session: the playable game (PLAN §2.2), which also rules on proposals 1, 2 and 4; and the refresh when the 2026 Census's first results are out (PLAN §14 names June 2027).

## Tier-tagged open items

- **Opus-ready:** L1 and L3. The "Opus-ready, later" list in `docs/AUDIT.md` §10, less D1.
- **Still-needs-Fable:** L4, step 1 above. After it, L4 is Opus-ready once L1 is merged.
- **Renzo-only:**
  1. The word to push this branch and open its pull request, then the merge.
  2. Sending the email to NCEI (`ncei.orders@noaa.gov`; where the address comes from is in the notes file).
  3. The X thread's link and date.
  4. Stale local branches, left for him because `git branch -D` is denied to a session on this PC: `p3/3.3-remote-country-sentence`, `p3/3.3d-receipts`, `p6/6.4-linkedin-posted`, `p6/6.4-retro-rules-in-force`, `p6/6.4-retro-rules-second-pass`, `p6/6.4-section-d-chores`, `l2-tests-no-network`, `p6/6.4-l2-merged`, `p6/6.4-rulings-2026-12-09`, `p6/6.4-two-tickets`, and this branch once it is merged.
  5. A 4.1 GB copy of the raw files in this session's scratchpad (`...\Temp\claude\s\533306691579\scratchpad\out\raw_mod`), left because a session does not delete folders. It can go.
  6. The two old commits that hold the home-network address and the account path (AUDIT C3). Fable's advice: leave them.
  7. The `/handoff` hook, which measures against the 1M countdown: his configuration, under `~/.claude/`.
  8. In `tavrell-review`, two tickets are not cut (one shared network fixture for the four browser checks; runs in WebKit and Firefox). That project's own planning thread cuts them, on his word.
  9. The repository's monitoring, once traffic passes the trigger in `docs/MAINTAINING.md`.

## Context at hand-off

From `get_usage`, of a 400,000 window: 32% (126,563) at the session's first reading, before any edit; 51% (202,000) when the reading of the code was done and the runs were started; 56% (225,376) when this file was written. The session stopped rewriting at the 51% reading: it wrote the ruling and the evidence, and left the ticket's fold-in and the builder's read to a fresh session. `/handoff` was not tried; this file was written by hand.

## Gotchas found this session

- **A session starts at about 32% here** before it reads anything of the task: the tools, the skills list and the memory files fill it. Reading `fetch.py`, `audit.run`, `export.load`, the ticket and two notes took it to 51%. A planning task on this repository has room for one of: the reading, or the writing.
- **Python's output to a file is held until the script ends**, so a log of a long run is empty while it runs. Do not wait on it; wait for the run.
- Two real-data runs side by side each took about 10 minutes for the audit and 8.5 for the build, against 8 and 7 alone.
- `audit.run` takes `spots_path`, `doc_path` and `reports_dir`, so a failed audit can be measured with no change to the repository.
- Carried: `npm run format:check` does not read `docs/`, `HANDOFF.md`, `scripts/` or `reports/`. Do not run `ozciv audit` in the repository before L1 is merged: the run removes the hand-written Grid row. A session started from another session cannot start a session while Renzo is on Remote Control. An approval passed to another session is quoted word for word, with the question it answered. The Codex review bot is never re-triggered.
