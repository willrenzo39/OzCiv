# HANDOFF — 2026-12-05 — Phase 6's readiness pass is done

## State now

- **Phase 5 is merged and its gate is passed.** `main` is at `a5f4548`; CI is green. The gate's record is `docs/handoff-archive/2026-12-05-after-the-gate.md`.
- **Phase 6's readiness pass (session 6.0) is done**, on branch `p6/6.0-readiness`: documents only (`docs/PHASES.md` §8, `docs/GLOSSARY.md`, this file, `docs/retro.md`). Not pushed.
- **Session 6.1 is now four tickets.** Three are ready for a build session: 6.1a, 6.1b, 6.1c. One is not: 6.1d.
- **What was measured on the built site** (the table is in `docs/PHASES.md` §8, session 6.0):
  - Data for first paint: 235.5 KB gzipped (limit 500). Holds.
  - First-load script: 177.8 KB (limit 200). Holds. Frame times hold (`npm run perf`).
  - **Largest contentful paint: about 3.4 s on `/` and on a region page, against 2.5 s. Misses.** This is a stand-in measure (a browser slowed to Lighthouse's phone), not Lighthouse.
  - **Lighthouse: not measured.** It is not an approved dependency. Fable's estimate is Performance in the mid 80s on the two map pages, against 90.
- **In a wide font** (a Linux desktop's, and CI's) four texts leave their box, and the yield name "Production" does so at every size. With a condensed label font, as on a Mac or a phone, only "Production" at 320 px does. 6.1a fixes them.
- **Not verified in any ticket so far:** Safari, Firefox, an Android phone, a screen reader. 6.2 takes the first two.

## Next session

- **6.1a, The layout in other systems' fonts**, Opus, effort medium, about US$4. A build session starts only on Renzo's word.
- Kickoff: "Read HANDOFF.md, then section 8's opening and session 6.1a in docs/PHASES.md, and 5.3c's ruling 9. Build 6.1a on p6/6.1a-other-fonts, tests first, red before the code."
- Then 6.1b, then 6.1c, one at a time, each from `main` after the one before is merged.
- **Resume prompt for planning:** "Read HANDOFF.md in the OzCiv repository, then the archived hand-off's 'For the planning (Fable) session' part (`docs/handoff-archive/2026-12-03-after-5.1f.md`). You are the planning session. Phase 6's readiness pass is done. Check each 6.1 build with your own script (start from `p6-check-scripts/readiness/`), and close 6.1d's two open boxes."

## Tier-tagged open items

- **Opus-ready**, in this order:
  1. **6.1a** The layout in other systems' fonts.
  2. **6.1b** Steady tests and two loose ends (the two unsteady tests, the scrolled picture, `yieldButton`, a negative half).
  3. **6.1c** Response headers, the sitemap and the site's address.
- **Still-needs-Fable:**
  - **6.1d, The load on a slow phone.** Its rulings so far are written. Two boxes are open:
    1. Renzo's yes to `lighthouse` 13.7.0 as a development dependency (below).
    2. Fable's reading of Lighthouse's own numbers, the day he says yes. The stand-in says the two cheap levers (the page asks for its site files at once; the map's names are shaped after the first frame) bring 3.4 s to about 3.1 s, not to 2.5 s. If Lighthouse agrees, a ruling on how the site files load comes first.
  - **6.2, the end-to-end audit**: a fresh Fable session, after 6.1.
  - Fable's own check of each 6.1 build before its pull request.
- **Renzo-only, to say:**
  1. **`lighthouse` as a development dependency** (PLAN §4.4). It measures PLAN's last two rows before anything is deployed; it is not shipped and not run in CI. On a no, those rows are read after the deploy from PageSpeed Insights, and a miss is found later.
  2. **If the load still misses after the cheap levers:** change how the site files load (more work, some risk to a finished Phase 5), or restate PLAN §13.4's target. Not to decide until the numbers are in.
  3. **At 6.3:** the domain (PLAN §14); creating the Vercel project, after which every merge to `main` is a production deploy; the share previews on X and LinkedIn; the site on his own phone.
  4. **Before 6.4:** the name (PLAN §14), and the empty Grid table in `DATA_AUDIT.md` ("not now" twice; Fable would fill it before a post links to that file).
  5. **Inside 6.2:** a download of Playwright's Firefox and WebKit; his minute as a stranger; a real trackpad; a screen reader if he wants it.
  6. **Unchanged from the last hand-off:** "Edited to April 2026" in Tumut's badge note; the share cards carry no periods (5.3a, ruling 10); the two "left unless" pictures in `reports/fidelity/`; the three things in 5.1f he did not ask for; the retro entries marked `proposed`; and the older list in `docs/handoff-archive/2026-12-03-after-5.1f.md`.
- **Left, each with its reason in `docs/PHASES.md` §8:** `out/` at 114 MB; the flaky first frame; the frame gap not gated; Chromium's lost tap after a fast drag; `fetch` not retrying a read timeout.

## Gate status

| Check | Result | Evidence |
| --- | --- | --- |
| Phase 5 → 6 gate | pass (2026-12-05) | `docs/PHASES.md`, under "HANDOFF gate, Phase 5 → 6"; `reports/phase-5-gate.md` |
| Every item tagged for this pass is ruled | pass | The table "What the pass took in" in §8: a named ticket, left with a reason, or Renzo-only |
| 6.1a, 6.1b, 6.1c against the ship-loop checklist | pass | §8, "Readiness". An independent read as the builder found nineteen points to fix; all are closed in the tickets; the read was not repeated after the edits |
| 6.1d against the checklist | **not ready** | Two boxes open, at the ticket's head |

## Frozen artifacts

| File | Hash (sha256) |
| --- | --- |
| `data/frozen/grid.v1.json` | `b90e3f54a1ff5cda50a8516a0976d55deb3cdb3b6d9113812be2edea3ef670a3` |
| `data/frozen/badges.config.json` | `337ca5a22c0283cbd10d27aa81e5dd60e1dff46b7158f28592415696623bca6d` |
| `data/frozen/yields.config.json` | `a45342a0f5303e7f5f7732d7d6da9e7121b50c9d24b4a5bf5dd87d324828b855` |

Checked on 2026-12-05 with `shasum -a 256`; unchanged.

## Gotchas found this session

- **The largest paint is not the map.** A canvas does not count, so Lighthouse's figure is the pill's note, which is drawn when the site files are in. The map's first frame comes at the same moment.
- **The label font list is condensed on a Mac and a phone, and on nothing else.** A check under plain Arial or Verdana is harsher than any real phone; a Linux desktop and CI are the real wide case.
- **A box that hides its overflow clips an absolutely placed element only from that element's nearest placed ancestor.** A probe without that rule reported the desktop rail's texts as cut.
- **A static export supports no `headers()`.** Headers go in `vercel.json`, and the test server has to send them too or no test runs under them.
- **Not confirmed in any doc:** that the host serves `/r/<slug>` from `<slug>.html` with no setting, and whether its 100 MB upload limit touches a build's output. Both are found at the first deploy (6.3, part c).
- CI draws in a wider font than this PC; a row must not assert anything that depends on the font. Run a finish line with no other browser script going.
- Fable's measures for this pass are outside the repository, in `p6-check-scripts/readiness/`, with a `README.md`.
