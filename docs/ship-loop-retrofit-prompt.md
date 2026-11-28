# OzCiv — retrofit the ship-loop after session 1.2

I've already kicked off OzCiv. Planning and architecture are done, the public repo and the scaffold are in place, and session 1.2 (source recon) is the session that was in flight when I wrote this. Run this prompt only after 1.2 has finished and handed off.

This is a planning-and-docs pass. Do not write application code. Do not redo the plan. Do not rewrite `docs/PLAN.md` or `docs/PHASES.md` from scratch. Read my `ship-loop` skill and execute it, and use `fable-orchestration` for this session itself — you are Fable. Do not ask Fable to explain or show its reasoning step by step.

## Paths that already exist — use them

Do not invent a second tree.

- `docs/PLAN.md` is the destination document. Treat it as the PRD. `write-a-prd` is not needed.
- `docs/PHASES.md` is the session breakdown. Tickets already live there. Tighten them in place; do not run `prd-to-issues` unless a ticket cannot be made Opus-ready without becoming its own issue, and even then ask me first.
- `docs/GLOSSARY.md` was seeded in session 1.0 from PLAN §3. Do not create `CONTEXT.md` or a second glossary.
- `docs/decisions/` holds ADRs, numbered `0001-slug.md`. Only `0001-real-geography-hex-grid.md` (D2) exists today. Do not create `docs/adr/`.
- `docs/retro.md` already has short entries for the planning session, 1.0 and 1.1. Append here. Do not create `docs/RETRO.md`.
- `docs/DATA_AUDIT.md` exists; 1.2 writes the generated tables and the field notes.
- `HANDOFF.md`, `task-progress.md` and `CLAUDE.md` are the current session state. Start with `HANDOFF.md`.
- The public repo is https://github.com/willrenzo39/OzCiv. Session branches are `p<phase>/<session>-<slug>`.

## Do this, in order

1. **Read first.** `HANDOFF.md`, then `docs/PLAN.md`, `docs/PHASES.md`, `docs/GLOSSARY.md`, `docs/DATA_AUDIT.md`, `docs/retro.md`, everything in `docs/decisions/`, `CLAUDE.md` and `task-progress.md`. Skim only as much of the 1.2 output as you need to name terms and decisions accurately.

2. **Glossary.** Backfill `docs/GLOSSARY.md` with terms already in use in those docs, or in the 1.1 and 1.2 work, that are missing or still fuzzy. Keep the existing format. Do not rename ratified terms (seat hex, facility, bare "territory", and the rest) without a challenge and a recorded reason.

3. **ADRs.** Backfill `docs/decisions/` for key decisions already made that meet the `grill-with-docs` tests: hard to reverse, surprising without context, and the result of a real trade-off. D1–D10 were all accepted in session 1.0; only D2 has an ADR. Candidates are the ones a future reader would wonder about — region unit, web stack, Python pipeline, data vintage, scoring, build-not-fork, tone and guardrails, off-map insets, and any 1.1 or 1.2 decision that locked a path. Skip easy-to-reverse or obvious ones. Hex width is not final until session 2.2, so do not pretend it is. Number on from 0001. Use the short ADR format from `grill-with-docs`. Status `accepted`, with a date and the session it was decided in.

4. **Retro.** Run a ship-loop retro on sessions 1.1 and 1.2. If you can do it without inventing or deleting, lift the existing planning and 1.0 lines into the richer template too, keeping what was already true. Append dated entries to `docs/retro.md` using the ship-loop template: what went wrong, root cause in the setup (not "the model was dumb"), the fix as a single rule / lint check / doc / skill change, status `proposed`, an evidence pointer, and a one-line post seed in the shape *tried / broke / fixed / would do differently*. Useful material is already in `docs/retro.md` (the `grill-with-docs` path mismatch; the Next 16 template pulling Google Fonts; the fresh-clone gate). Use 1.2's HANDOFF, DATA_AUDIT field notes, and any failed fetches or licence issues as well. Do not mark anything `approved`. I sign that off.

5. **Readiness.** Confirm the Phase 1 → 2 handoff gate in `docs/PHASES.md`. Then check the next tickets, starting with session 2.1, against the ship-loop pre-build readiness checklist. Tighten any ticket a fresh Opus session would still have to ask about — user stories, out of scope, finish-line commands, blocked-by, leftover decision space. Edit `docs/PHASES.md` in place for those tightenings only. If something still needs my taste, mark it *still-needs-Fable* or *Renzo-only* in `HANDOFF.md`. Do not start phase 2.

6. **Challenge me.** If a backfilled ADR, a glossary term, or a ticket tightening is on shaky ground, say so with reasons. Do not just agree with `PLAN.md` if the 1.2 evidence contradicts it.

7. **Hand back.** Tell me what you wrote, which retro fixes you propose, which tickets you tightened, and a tier-tagged list (*Opus-ready* / *still-needs-Fable* / *Renzo-only*). Run `checkpoint`. Do not commit rule or skill changes. Do not post. Do not write application code.

No `/goal` lines. No waiting on a later date.
