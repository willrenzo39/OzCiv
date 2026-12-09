# HANDOFF — 2026-12-10 — ruling 8 folded into ticket L4; L4 is Opus-ready once L1 is merged

## State now

- **`main` is at `025623d`** (pull request 83, ruling 8 under ticket L4). The site is live at https://oz-civ.vercel.app. Each merge to `main` is a production deploy.
- **This branch, `p6/6.4-l4-fold`**, cut from `main` at `025623d`, is documents only and is not pushed. It changes `docs/PHASES.md` (ticket L4 rewritten, and its row in the table), `docs/GLOSSARY.md` ("Pass mark"), `docs/retro.md` and this file. The push and the pull request wait for Renzo's word.
- **Ticket L4 is rewritten as one text.** Rulings 1 to 8 and rows 1 to 11 now describe a pass mark of fourteen keys: `passed`, four table hashes and nine input hashes (the manifest, the raw files as they are on disk, and seven committed files). The block that stood under the readiness line is gone: its rulings are in rulings 2 to 7, and its evidence is under "Evidence for ruling 8".
- **L4 is Opus-ready once L1 is merged.** The order is L1, then L4; L3 at any time. L1 and L3 are unchanged.
- **One ruling was added on 2026-12-10**, in ruling 8's "Not bound" list: `reports/grid/28/metrics.json`, which ticket L1 gives the audit, is not named by the mark. No site file is made from it, and its check is about a row of the document, not about the data. Renzo can overturn this; to bind it is one more key, and needs L1's code to show where the path comes from.
- The email to NCEI is drafted, in the shared notes folder (`two-tickets-handover.md`), not in the repository. Nothing was sent.
- The hand-off before this one is in the history of this file at `025623d`.

## What was verified, and how

All on 2026-12-10, on `main` at `067c84e` and `025623d` (no file under `scripts/`, `data/` or `reports/` differs between them), by commands that write nothing. `git status` showed only the documents.

- Every hash in the ticket that is not a file's `sha256sum` was printed by `hashlib`: the rows' text, ruling 2's worked example and its changed case, `raw_files` from the committed manifest's recorded hashes, and `spot_values.csv` with one field changed.
- For the manifest, the seven files and the region table, the committed bytes and the bytes on disk have the same sha256, so CI and Renzo's PC hash the same bytes.
- Every name, signature and message the ticket uses is in the code as written (read by this session and, separately, by the reader below).
- **The read as the builder** was made by a separate reader: one Opus agent that had not seen the ticket, read only, against the code. Its first read found one blocker (L1's metrics file, ruled on above) and twelve smaller places to guess, each reworded. Its second read found no blocker and three wordings, which were then changed.
- Carried from 2026-12-09, by runs on a copy of the raw files: the gap is real (a fetch the audit rejects leaves all four table hashes unchanged, and the build writes); today's build gives the nine committed site files byte for byte; an audit failed by one spot value changes no committed file but the three Grid lines L1 covers. The scripts and logs are in the shared notes folder, under `l4-ruling/`.

## What was not verified

- The last three wording changes (the sentence on when the next audit fails on the metrics file; row 8's `--out` path; "the files ruling 8 names") were not read again by the reader.
- The commands through `cli.py` (exit codes, the build's messages): the ticket's code does not exist yet. Hashing the raw files cold. Whether GDAL reads any of the eleven files in `data/raw/b9-forests/` that the manifest does not list.
- What L1's code looks like once built. L4 names `built[0]` and `run`'s arguments as they are today, and its ruling 4 says "nothing else in `run` moves".
- That a changed SA2 row or population grid changes a site file with the four table hashes unchanged: read in the code, not shown by a run.
- Carried: the card X drew for the thread, and its text as posted; whether a cloud thread in `tavrell-review` loads the root `CLAUDE.md`; WMO's list of countries' conditions on commercial re-export; the Bureau of Meteorology's terms for its cyclone database.

## Next session

In order:

1. Ticket L1's build session (Opus), on Renzo's word. It does not run `ozciv fetch`: a fetch rewrites the manifest, and L4's ruling 7 holds the manifest's hash as it is today. (L1's finish line says to fetch if `data/raw/` is empty; on Renzo's PC it is not.)
2. Ticket L4's build session (Opus), after L1 is merged. Its kickoff line is in the ticket. Its finish line starts with a check of nine hashes that takes seconds; if one differs, a file has changed since ruling 7 was measured and the session stops.
3. Ticket L3's build session at any time.
4. When Renzo has sent the email to NCEI, record the date in `docs/decisions/0011-data-licence-rule.md`, and the address it went to.
5. When Renzo gives the X thread's link and date, record the thread as posted in `docs/launch/x-thread.md`. Looking at the card X drew needs a browser, and is done only if his own message asks for one.

Later work that needs its own Fable planning session: the playable game (PLAN §2.2), which also rules on proposals 1, 2 and 4; and the refresh when the 2026 Census's first results are out (PLAN §14 names June 2027).

## Tier-tagged open items

- **Opus-ready:** L1 and L3 now; L4 once L1 is merged. The "Opus-ready, later" list in `docs/AUDIT.md` §10, less D1.
- **Still-needs-Fable:** nothing open. After L4's merge, Fable marks D1 in `docs/AUDIT.md`.
- **Renzo-only:**
  1. The word to push this branch and open its pull request, then the merge.
  2. Whether the mark should name `reports/grid/28/metrics.json` after all (ruled not bound on 2026-12-10; see "State now").
  3. Sending the email to NCEI (`ncei.orders@noaa.gov`; where the address comes from is in the notes file).
  4. The X thread's link and date.
  5. Stale local branches, left for him because `git branch -D` is denied to a session on this PC: `p3/3.3-remote-country-sentence`, `p3/3.3d-receipts`, `p6/6.4-linkedin-posted`, `p6/6.4-retro-rules-in-force`, `p6/6.4-retro-rules-second-pass`, `p6/6.4-section-d-chores`, `l2-tests-no-network`, `p6/6.4-l2-merged`, `p6/6.4-rulings-2026-12-09`, `p6/6.4-two-tickets`, `p6/6.4-l4-ruling`, and this branch once it is merged.
  6. A 4.1 GB copy of the raw files in the planning session's scratchpad (`...\Temp\claude\s\533306691579\scratchpad\out\raw_mod`), left because a session does not delete folders. It can go.
  7. The two old commits that hold the home-network address and the account path (AUDIT C3). Fable's advice: leave them.
  8. The `/handoff` hook, which measures against the 1M countdown: his configuration, under `~/.claude/`.
  9. In `tavrell-review`, two tickets are not cut (one shared network fixture for the four browser checks; runs in WebKit and Firefox). That project's own planning thread cuts them, on his word.
  10. The repository's monitoring, once traffic passes the trigger in `docs/MAINTAINING.md`.

## Context at hand-off

From `get_usage`, of a 400,000 window. The session that wrote ruling 8 handed off at 56% on 2026-12-09. Its conversation was then summarised, and it read 33% (133,787) when Renzo said to fold the ruling in here. It read 62% (248,187) when the reader's first report was in, past the 50% line, so it finished the fixes that report asked for, wrote this file and stopped. `/handoff` was not tried; this file was written by hand.

## Gotchas found this session

- **A reading of 33% just after a summary does not last.** The files had to be opened again, and one agent's report is long: the session went from 33% to 62% on one ticket.
- **A ticket that waits on an unbuilt ticket is read against that ticket's rulings.** Ruling 8 listed what the audit reads from today's code; L1 adds a file. A separate reader found it.
- A separate reader costs about 200,000 tokens of an Opus agent for a ticket of this size, and found what the writer could not see.
- Carried: `npm run format:check` does not read `docs/`, `HANDOFF.md`, `scripts/` or `reports/`. Do not run `ozciv audit` in the repository before L1 is merged: the run removes the hand-written Grid row. Python's output to a file is held until the script ends. A session started from another session cannot start a session while Renzo is on Remote Control. An approval passed to another session is quoted word for word, with the question it answered. The Codex review bot is never re-triggered.
