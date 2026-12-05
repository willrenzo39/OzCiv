# HANDOFF — 2026-12-05 — Lighthouse is read; 6.1d is written and waits on Renzo's two words

## State now

- **Phase 6's readiness pass (session 6.0) is merged.** `main` is at `08b80cf` (pull request 54); CI is green.
- **Renzo approved `lighthouse` 13.7.0 as a development dependency** on 2026-12-05. It is not installed in the repository yet: 6.1d's build adds it. Fable ran it from a scratch folder.
- **This branch, `p6/6.0-lighthouse`,** holds what Lighthouse read and 6.1d's ticket: documents only (`docs/PHASES.md` §8, `docs/GLOSSARY.md`, this file, `docs/retro.md`). Committed, not pushed.
- **What Lighthouse reads on the built site** (its phone run; the tables are in `docs/PHASES.md` §8, "Lighthouse's own reading"):
  - `/`: Performance 86, largest paint 4.0 s. A region page: 85, 4.2 s. **Both miss** PLAN §13.4 (90, and 2.5 s).
  - `/regions`: 97 at the median, but unsteady (28 runs gave 74 to 99). `/about`: 100.
  - Accessibility: 100 on all four pages. Holds.
  - On an ordinary 4G line (9 Mbit/s) the site as built paints at 1.2 s.
- **No build reaches 2.5 s on Lighthouse's own slow line.** The best measured is 2.7 s.
- **A prototype of a two-stage load reads 96 and 96** (94 and 94 through the browser the ticket's command uses), steady over seven runs. 6.1d is written around it.
- **Not verified in any ticket so far:** Safari, Firefox, an Android phone, a screen reader. 6.2 takes the first two.

## Next session

- **Renzo's two words on 6.1d** come first (below). They do not hold up 6.1a to 6.1c.
- **6.1a, The layout in other systems' fonts**, Opus, effort medium, about US$4. A build session starts only on Renzo's word.
- Kickoff: "Read HANDOFF.md, then section 8's opening and session 6.1a in docs/PHASES.md, and 5.3c's ruling 9. Build 6.1a on p6/6.1a-other-fonts, tests first, red before the code."
- Then 6.1b, 6.1c, 6.1d, one at a time, each from `main` after the one before is merged.
- **Resume prompt for planning:** "Read HANDOFF.md in the OzCiv repository, then the archived hand-off's 'For the planning (Fable) session' part (`docs/handoff-archive/2026-12-03-after-5.1f.md`). You are the planning session. Lighthouse is read and 6.1d is written. Take Renzo's two words on 6.1d, run its independent read, and check each 6.1 build with your own script (start from `p6-check-scripts/`)."

## Tier-tagged open items

- **Opus-ready**, in this order:
  1. **6.1a** The layout in other systems' fonts.
  2. **6.1b** Steady tests and two loose ends.
  3. **6.1c** Response headers, the sitemap and the site's address.
- **Still-needs-Fable:**
  - **6.1d, The load on a slow phone.** Written for Fable's recommendation on both of Renzo's words. After his answer:
    1. If he takes the second recommendation, write the new row into PLAN §13.4.
    2. An independent read of the ticket as the builder (one Opus read, about US$4), and close what it finds.
    3. Mark the ticket ready. A different word on either point sends the ticket back to Fable first.
  - **6.2, the end-to-end audit**: a fresh Fable session, after 6.1.
  - Fable's own check of each 6.1 build before its pull request.
- **Renzo-only, to say:**
  1. **The map first, the rest after** (6.1d, rulings 3 to 8). The map and the pill are drawn from seven small files; the three big ones are asked for once that first frame is on screen.
     - On a slow phone the map comes about 0.85 s sooner than today, and Lighthouse scores 96.
     - There, the panel, the legend card and the map's answer to a finger come about 0.4 s later than today. On an ordinary line nobody sees a difference.
     - Fable recommends yes. On a no, the ticket shrinks to preloading the nine files (89 and 87, still a miss), and PLAN's Performance row is restated or carried as a miss with his name.
  2. **The line PLAN's largest-paint row is read on.** PLAN says "a throttled 4G profile" and names none. Fable recommends a 4G line of 9 Mbit/s and 60 ms with the processor slowed four times, where 2.5 s holds with room. Lighthouse's score, taken on the slow line, stays the bar there. On a no, he names the line or the figure.
  3. **Pushing this branch** and opening its pull request.
  4. **At 6.3:** the domain (PLAN §14); creating the Vercel project, after which every merge to `main` is a production deploy; the share previews on X and LinkedIn; the site on his own phone.
  5. **Before 6.4:** the name (PLAN §14), and the empty Grid table in `DATA_AUDIT.md` ("not now" twice; Fable would fill it before a post links to that file).
  6. **Inside 6.2:** a download of Playwright's Firefox and WebKit; his minute as a stranger; a real trackpad; a screen reader if he wants it.
  7. **Unchanged from earlier hand-offs:** "Edited to April 2026" in Tumut's badge note; the share cards carry no periods (5.3a, ruling 10); the two "left unless" pictures in `reports/fidelity/`; the three things in 5.1f he did not ask for; the retro entries marked `proposed`; and the older list in `docs/handoff-archive/2026-12-03-after-5.1f.md`.
- **Left, each with its reason in `docs/PHASES.md` §8:** `out/` at 114 MB; the flaky first frame; the frame gap not gated; Chromium's lost tap after a fast drag; `fetch` not retrying a read timeout; the map's names shaped at load (it buys nothing in Lighthouse).

## Gate status

| Check | Result | Evidence |
| --- | --- | --- |
| Phase 5 → 6 gate | pass (2026-12-05) | `docs/PHASES.md`, under "HANDOFF gate, Phase 5 → 6"; `reports/phase-5-gate.md` |
| 6.1a, 6.1b, 6.1c against the ship-loop checklist | pass | §8, "Readiness". An independent read found nineteen points; all are closed; the read was not repeated after the edits |
| PLAN §13.4, Lighthouse Performance ≥ 90 | **miss** on the two map pages (86, 85) | §8, "Lighthouse's own reading" |
| PLAN §13.4, largest paint ≤ 2.5 s | **miss** on Lighthouse's slow line (4.0, 4.2 s); holds on a 9 Mbit/s line (1.2 s). Which line is Renzo's to say | The same |
| PLAN §13.4, Accessibility ≥ 95 | pass (100 on four pages) | The same |
| 6.1d against the checklist | **not ready**: waits on Renzo's two words, then an independent read | The ticket's head |

## Frozen artifacts

| File | Hash (sha256) |
| --- | --- |
| `data/frozen/grid.v1.json` | `b90e3f54a1ff5cda50a8516a0976d55deb3cdb3b6d9113812be2edea3ef670a3` |
| `data/frozen/badges.config.json` | `337ca5a22c0283cbd10d27aa81e5dd60e1dff46b7158f28592415696623bca6d` |
| `data/frozen/yields.config.json` | `a45342a0f5303e7f5f7732d7d6da9e7121b50c9d24b4a5bf5dd87d324828b855` |

Checked on 2026-12-05 with `shasum -a 256`; unchanged.

## Gotchas found this session

- **Lighthouse's phone figure is an estimate from the order of the requests,** not a stopwatch. It counts every request that ends before the largest paint in the trace it watched. A design that is faster for a slow visitor (the rest asked for at once) scores 86; one that waits two animation frames after the pill scores 96.
- **The largest paint is the pill's note,** not the map: a canvas does not count.
- **The host compresses static files no better than gzip 9** (a file of its own was served at brotli 3's size). Nothing is gained from the deploy.
- **`/regions` swings** with the browser that runs it: its table is 11,900 cells. Chrome launched by Playwright reads it about 15 points lower than Playwright's own Chromium. 6.1d's command takes the middle of five scores in Playwright's Chromium.
- **In Git Bash,** `--pages /,/r/...` is rewritten into Windows paths; prefix the command with `MSYS_NO_PATHCONV=1`.
- **A `force-static` route can build a file into `out/data/`** (confirmed in a scratch clone), and Lighthouse runs through Playwright's Chromium given a debugging port.
- CI draws in a wider font than this PC; a row must not assert anything that depends on the font. Run a finish line or a Lighthouse run with no other browser script going.
- Fable's measures are outside the repository, in `p6-check-scripts/readiness/` and `p6-check-scripts/lighthouse/`, each with a `README.md`.
