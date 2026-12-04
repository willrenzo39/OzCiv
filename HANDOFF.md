# HANDOFF — 2026-12-05 — the Phase 5 → 6 gate is passed

## State now

- **Phase 5 is merged.** `main` is at `5893e05` (5.3c, pull request 51) and its CI is green (Site and Pipeline). Pull requests 37 to 51 hold 5.1a to 5.2d, the fidelity pass (5.3) and its three fixes, 5.3a to 5.3c.
- **The gate is passed** (2026-12-05; `docs/PHASES.md`, under "HANDOFF gate, Phase 5 → 6"). This session wrote documents only, on `p5/gate-5-to-6`. Not pushed.
- **The record of 5.3c** is `docs/handoff-archive/2026-12-05-after-5.3c.md`: its rows, Fable's check, Renzo's phone check, and ruling 9 (a badge name wraps), which CI's wider font forced after the pull request was opened.
- **The numbers as merged**, from the build's last finish line on 5.3c's code, every step exit 0:
  - 380 unit tests; e2e 317 passed, 241 skipped by project, 0 failed.
  - First load 177.8 KB gzipped for `/` and `/r/sydney-inner-city` (limit 200; 217.3 KB with the `nomodule` polyfills).
  - `perf` 12 passed, 2 skipped; `shots` 48 passed, no picture changed; `out/` is 114 MB.
- **Not verified in any ticket of Phase 5:** Safari, Firefox, an Android phone, a screen reader. Every test ran in Chromium; every phone check was Chrome on Renzo's iPhone.

## Gate status (Phase 5 → 6)

| Check | Result | Evidence |
| --- | --- | --- |
| 5.1a to 5.2d merged | pass | Pull requests 37 to 47 on `main`; the 112 acceptance rows are in `reports/phase-5-gate.md` (111 pass, 1 superseded) |
| The fidelity pass (5.3) done | pass | Pull request 48; rulings in session 5.3 of `docs/PHASES.md` |
| Its fixes merged, or listed with Renzo's name | pass | 5.3a (49), 5.3b (50), 5.3c (51) are merged; none is carried |
| Open findings from `review` listed by severity | pass | `reports/phase-5-gate.md`, "Open findings from `review`, by severity": none high, none medium open; the rest low or for information, each left with its reason |

## Next session

- **Phase 6's readiness pass**, Fable, effort high. Phase 6 (6.1 to 6.4, `docs/PHASES.md` §8) has not been checked against the ship-loop checklist, and it gets that pass before 6.1 starts.
- **Resume prompt for planning:** "Read HANDOFF.md in the OzCiv repository, then the archived hand-off's 'For the planning (Fable) session' part (`docs/handoff-archive/2026-12-03-after-5.1f.md`). You are the planning session. The Phase 5 → 6 gate is passed. Do Phase 6's readiness pass: check sessions 6.1 to 6.4 in docs/PHASES.md against the ship-loop checklist, take in what HANDOFF.md tags for it, and cut the tickets."

## Tier-tagged open items

- **Opus-ready:** nothing until the readiness pass cuts Phase 6's tickets.
- **Still-needs-Fable:** Phase 6's readiness pass.
- **Tagged for Phase 6's readiness pass, unchanged:**
  - names shaped at load
  - Chromium's lost tap after a fast drag
  - `roundHalfUp` on a negative half
  - the frame gap not gated
  - the flaky first frame
  - `fetch` retries
  - the empty Grid table in `DATA_AUDIT.md`
  - the ship-loop retro entries
  - `OZCIV_SITE_URL` at deploy (6.3)
  - `out/` at 114 MB (6.1)
- **Proposed for Phase 6's readiness list; each waits for Renzo's yes** (nothing goes to Phase 6 without his name):
  1. **The site in other systems' fonts.** The text font list starts with Bahnschrift, a narrow font only Windows has. Every picture and every check of Phase 5 was made in it. CI's Linux font showed the Badges list running past its card (5.3c, ruling 9); only the legend card has been looked at in other fonts since. A Mac and an iPhone draw with Avenir Next, an Android phone with Roboto.
  2. **The two unsteady earlier tests** (`e2e/map.spec.ts:249`, `e2e/panel.spec.ts:244`) **and the unsteady scrolled picture.** They fail now and then on a busy machine and pass on a re-run.
  3. **The legend card's cap at a larger text size.** Its cap is in px and assumes the chip row's present height (review of 5.3c, low).
- **Renzo-only, to say or to overrule:**
  - "Edited to April 2026" inside Tumut's badge note.
  - The share cards carry no periods (5.3a, ruling 10).
  - The two "left unless" pictures in `reports/fidelity/` (5.3, ruling 5).
  - The three things in 5.1f he did not ask for: a double click zooms about its first tile; the upright sheet is left as it is; a turn keeps the zoom except at the national and region views.
  - The older list in `docs/handoff-archive/2026-12-03-after-5.1f.md`: the frozen sentence that overstates (Tumut – Tumbarumba's "100%"); the retro entries marked `proposed`; the judgment calls of 4.2a to 4.2g; EarthCiv; `DATA_AUDIT.md` for the first post; `legend-mapping.csv`; salt lakes; ADR-0011; `ruff`.
  - Pushing `p5/gate-5-to-6` and merging its pull request.

## Frozen artifacts

| File | Hash (sha256) |
| --- | --- |
| `data/frozen/grid.v1.json` | `b90e3f54a1ff5cda50a8516a0976d55deb3cdb3b6d9113812be2edea3ef670a3` |
| `data/frozen/badges.config.json` | `337ca5a22c0283cbd10d27aa81e5dd60e1dff46b7158f28592415696623bca6d` |
| `data/frozen/yields.config.json` | `a45342a0f5303e7f5f7732d7d6da9e7121b50c9d24b4a5bf5dd87d324828b855` |

Checked on 2026-12-05 with `shasum -a 256`; unchanged.

## Gotchas found this session

- **CI draws in a wider font than this PC.** `--font-text` starts with Bahnschrift, which Linux lacks. A row that asserts a box holds its text can pass here and fail in CI. To see it here, set `:root{--font-text:"DejaVu Sans",sans-serif}` in a script (the font is installed), or add `letter-spacing` to widen any font.
- A row must not assert anything that depends on the font: "no button ends past the card's content edge" holds in any font; "every row is 21 px" does not.
- Fable's check scripts for 5.3c, with the wide-font check (`wide.mjs`), are outside the repository in `p5-check-scripts/fable-5.3c/`.
- Run a finish line with no other browser script going: `perf` crashed ("Target crashed") beside other Chromium runs.
