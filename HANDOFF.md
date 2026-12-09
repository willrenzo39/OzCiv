# HANDOFF — 2026-12-09 — ticket L2 merged, and Renzo's rulings on the audit's open items

## State now

- **`main` is at `0bf7480`.** The site is live at https://oz-civ.vercel.app. Every session of Phase 6 and ticket L2 are merged. Each merge to `main` is a production deploy.
- **Ticket L2 is merged** (pull request 79, `b31aa83`; its record, pull request 80). `scripts/tests/conftest.py` holds one session-wide fixture, `no_network`, that fails any pipeline test that reaches the network. "Pipeline" and "Site" passed on Linux, on both pull requests and on `main`.
- **Both launch posts are out.** LinkedIn on 2026-12-07 (`docs/launch/linkedin-post.md`). Renzo said on 2026-12-09 that the X thread is posted; its date, link and text as posted are not recorded, and nobody has looked at the card X drew.
- **All 26 retro rules are in force**, in six files under `~/.claude/`. `docs/retro-rules-draft.md` holds each ruling and where its backup is.
- **`willrenzo39/tavrell-review` has a `CLAUDE.md`** (its pull request 46, merged as `6233291`) with the four rules that project's cloud threads could not reach.
- **This branch, `p6/6.4-rulings-2026-12-09`**, is documents only; its push and pull request wait for Renzo's word, and the merge is his. It records the rulings below in `docs/AUDIT.md` (sections 8 and 9, and row F6), deletes `task-progress.md`, moves the two prompt files to `docs/handoff-archive/`, and rewrites this file.
- The hand-off before this one is `docs/handoff-archive/2026-12-09-after-l2-merged.md`. It holds ticket L2's check table, that session's gate table and its gotchas.

## Renzo's rulings of 2026-12-09

Each is Fable's advice of that day, which he accepted whole ("I agree with your recommendation").

1. **The five architecture proposals** (`docs/AUDIT.md` §8). Proposal 3 is approved. Proposal 5 is approved in part: the build reads a pass mark (finding D1); the split of `audit.py` is not. Proposals 1, 2 and 4 are held until the playable game's planning session.
2. **The three leftover files** (AUDIT F6). `task-progress.md` is deleted. `fable-plan-prompt.md` and `ship-loop-retrofit-prompt.md` are kept as the record of how the project started, in `docs/handoff-archive/`.
3. **NCEI's answer on IBTrACS** (ADR 0011). The email goes now, not when a paid version is near: it is free, a reply can take weeks, and the answer decides whether a paid game can hold cyclones. Fable drafts it; Renzo sends it.
4. **The hardware checks.** A real trackpad, a large iPad (B2) and Safari on a Mac (B7) are accepted as known gaps. The screen reader check on his phone was his choice and is not answered.

## What was not verified

- The card X drew for the thread, and the thread's text as posted.
- The repaired `grill-me` and `grill-with-docs` skills have not been run by a fresh session. This session's skill list shows the new descriptions; no body was loaded.
- Whether a cloud thread in `tavrell-review` loads the root `CLAUDE.md`, and which context gauge it can read.
- That ticket L2's tests were red before `conftest.py` existed is the build session's word. Fable's check ran on Windows; Linux is CI's result alone.
- Today's advice on the five proposals rests on the audit's own descriptions. The site's code was not read again.
- Carried: WMO's list of countries' conditions on commercial re-export, and the Bureau of Meteorology's terms for its cyclone database, were not read. `ozciv audit` was not run.

## Next session

In order:

0. If `p6/6.4-rulings-2026-12-09` is not yet on `main`: on Renzo's word, push it and open its pull request (documents only).
1. Cut two tickets in `docs/PHASES.md`, after reading `READINESS.md` in the `ship-loop` skill: proposal 3 ("the hexes of each region" from one function in `topology.ts`), and the pass mark the build reads (D1). The pass mark and ticket L1 both edit `scripts/ozciv/audit.py`: order them so neither branches from a `main` the other is about to change.
2. Draft the email to NCEI for Renzo to send. Take the contact address from NOAA's product page, not from memory. The question: may counts made from IBTrACS tracks be used in a paid product. When he has sent it, record the date in ADR 0011.
3. Ask Renzo for the X thread's link. Record the thread as posted beside `docs/launch/x-thread.md`, and look at the card X drew. A wrong card is a ticket for Fable to cut.
4. Load `grill-me` and `grill-with-docs` once each and confirm the new text is served: `grill-me` opens with "Interview the user relentlessly", and `grill-with-docs` says to call `grill-me`. Do not start an interview.
5. Ticket L1's build session (Opus), on Renzo's word, before or with the next data refresh.

Later work that needs its own Fable planning session: the playable game (PLAN §2.2), which also rules on proposals 1, 2 and 4; and the refresh when the 2026 Census's first results are out (PLAN §14 names June 2027).

## Tier-tagged open items

- **Still-needs-Fable:** the two tickets of step 1.
- **Opus-ready:** ticket L1 (`docs/PHASES.md`, "Later ticket L1"). The "Opus-ready, later" list in `docs/AUDIT.md` §10 is unchanged apart from D1, which step 1 takes.
- **Renzo-only:**
  1. Sending the email to NCEI, once drafted.
  2. Stale local branches, left for him because `git branch -D` is denied to a session on this PC. A reminder is set for Friday 11 December 2026; its text names only three. The list now: `p3/3.3-remote-country-sentence`, `p3/3.3d-receipts`, `p6/6.4-linkedin-posted`, `p6/6.4-retro-rules-in-force`, `p6/6.4-retro-rules-second-pass`, `p6/6.4-section-d-chores`, `l2-tests-no-network`, `p6/6.4-l2-merged`, and this branch once it is merged.
  3. The two old commits that hold the home-network address and the account path (AUDIT C3). Fable's advice: leave them.
  4. The `/handoff` hook (the first gotcha below): his configuration, under `~/.claude/`.
  5. In `tavrell-review`, two tickets are not cut: one shared network fixture for the four browser checks, and runs in WebKit and Firefox. That project's own planning thread cuts them, on his word.
  6. The repository's monitoring, once traffic passes the trigger in `docs/MAINTAINING.md`.

## Context at hand-off

This session read 54% of its context used (217,088 of a 400,000 window, from `get_usage`) when this file was written, past the 50% line.

## Gotchas found this session

- **`/handoff` refused to run.** A hook on the skill read the context as 22% (219k of 1M) and blocked it, while `get_usage` read 54% of the 400K window. The global `CLAUDE.md` says the gauge is the figure. This file was written by hand; the mismatch is logged in `~/.claude/papercuts.md`.
- A session started from another session cannot start a session while Renzo is on Remote Control. The session he opened himself can.
- An approval passed to another session is quoted word for word, with the question it answered.
- The Vercel bot's and the Codex review bot's comments arrive as Auto-fix events. Neither needs a fix when it reports no finding, and the Codex bot is never re-triggered.
- `gh api repos/<owner>/<repo>/deployments?sha=` needs the full commit hash; the short one returns nothing. The commit's `status` and `check-runs` give Vercel's result and CI's in one read each.
