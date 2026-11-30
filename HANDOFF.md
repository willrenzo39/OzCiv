# HANDOFF — 2026-11-30 — after the 4.2 readiness pass (Fable) — the map renderer is now five tickets; 4.2a is ready

## State now

- **Phase 3 is complete on `main`** (`c2b0480`): session 3.3e was merged as PR #27. All nine site files are in `public/data/`, 238,160 bytes gzipped together.
- **This hand-off is on branch `p4/4.2-readiness`**, docs only, from that commit, **not pushed**.
- **Session 4.2 is now five tickets**, in `docs/PHASES.md` §6, each one Opus session:

  | Session | What it builds                                                                    | Effort | Blocked by   |
  | ------- | --------------------------------------------------------------------------------- | ------ | ------------ |
  | 4.2a    | The data loader and the pure modules in `src/lib/`                                | medium | Nothing      |
  | 4.2b    | The map canvas: terrain view, borders, pan and zoom, hover and select, frame time | high   | 4.2a merged  |
  | 4.2c    | Names and markers                                                                 | medium | 4.2b merged  |
  | 4.2d    | The other eight layers, the legend card and the layer rail | medium | 4.2c merged |
  | 4.2e    | The top bar, the compact and phone layouts, smoke test, screenshots, final numbers | medium | 4.2d merged |

- **Why five:** the old ticket was five tasks and one acceptance line with no rulings. It would not fit in half a context window, and DESIGN.md was silent on a dozen things a builder would have had to decide.
- **What the pass ruled** (the shared rulings head the tickets): map units and the screen formula; all nine files fetched at mount, `zod` in tests only; the URL's parameters, with a new `v` for the view; the national and region views and the zoom and pan limits; what a test can read from the map's root element; tokens and icons as modules; how a border is classed; every layer's fill; number formats; what the legend shows for each layer; what a name does when it does not fit; the order of markers; how frame time is measured and where the run lives.
- **The numbers in the acceptance rows** (edge counts, fills, views, name counts) were worked out by Fable from the committed site files by DESIGN.md's rules, with a script kept outside the repo. Two that were first written from mental arithmetic were wrong and were replaced by the script's.
- **The Phase 3 → 4 gate:** the site files are committed and both configs are frozen. Whether `DATA_AUDIT.md` is ready for a first post is Renzo's call (Renzo-only item 4).
- The previous handoff is `docs/handoff-archive/2026-11-30-after-3.3e.md`.

## Frozen artifacts

| File                             | Hash (sha256)                                                      |
| -------------------------------- | ------------------------------------------------------------------ |
| `data/frozen/grid.v1.json`       | `b90e3f54a1ff5cda50a8516a0976d55deb3cdb3b6d9113812be2edea3ef670a3` |
| `data/frozen/badges.config.json` | `337ca5a22c0283cbd10d27aa81e5dd60e1dff46b7158f28592415696623bca6d` |
| `data/frozen/yields.config.json` | `a45342a0f5303e7f5f7732d7d6da9e7121b50c9d24b4a5bf5dd87d324828b855` |

None was touched: this branch changes `docs/` and `HANDOFF.md` only.

## Next session

- **4.2a** (Opus, effort medium, branch `p4/4.2a-pure-modules` from `main`) can start once `p4/4.2-readiness` is merged. Then 4.2b to 4.2e, each after the one before is merged.
- A 4.2 session works on the site only. It needs nothing from `data/raw/`, so unlike the pipeline sessions it can run in its own worktree.
- **The next Fable work needs a fresh session.** The session that wrote this pass reached the hand-off line (half its context).

## Tier-tagged open items

- **Opus-ready:**
  - 4.2a, once this branch is merged; then 4.2b to 4.2e in order.
  - Carried, pipeline: everything under Opus-ready in the archived handoff (the `forest_nearest` edge cases, the `grid_sha256` default, true land built three times, the 3.3 review items).
- **Still-needs-Fable:**
  - The ship-loop retro entries for sessions 3.1f and 3.3e (`docs/retro.md` has the builders' three lines, not Fable's entries).
  - Whether `fetch` retries a read timeout (from 3.1f).
  - A ticket to fill the empty Grid table in `DATA_AUDIT.md` (found on 2026-11-30; Renzo said "not now").
  - The readiness passes of 5.1 and 5.2. 5.2's must make Receipts and `/about` link each licence and carry the README's notice, and must turn the on-map note's two phrases into links (4.2d and 4.2e leave them as plain text).
  - The fidelity pass after 4.2e, if Renzo's eyeball check asks for one; phases 5 and 6; DESIGN.md compare mode and search results.
- **Renzo-only:**
  1. Review and merge the pull request for `p4/4.2-readiness`, once it is opened.
  2. **Reading EarthCiv.** ADR-0008 says session 4.2 reads the EarthCiv fork's renderer for technique. The tickets leave that out: PLAN §11.2 already states the technique, and no document records the fork's address. Say yes to leaving it out, or give the address and say which ticket reads it.
  3. **Fable's calls in the tickets you may want to overrule**, listed under the shared rulings: the split into five; `v` in the URL; the two views' sizes; Cyclones as the Hazards layer's first choice; the number formats; a third canvas for names, so the selection outline sits under them; a name that does not fit is not drawn; the order of markers and the "+n"; a badge's icon in place of the name inside its seat hex on the Badges layer; the legend's words; frame time measured as the map's own work per frame, with the run kept out of CI; the first load sized by adding up the scripts the page loads.
  4. Whether `DATA_AUDIT.md` is ready for the first build-in-public post. Fable's view: yes, apart from the empty Grid table.
  5. After 4.2e: lay the sixteen screenshots beside `design/mock.html`, and pan and pinch the build on your own phone.
  6. Carried: the judgment calls of 3.1f and 3.3e in their archived handoffs; optional `legend-mapping.csv`; salt lakes; ADR-0011; retro fixes in `docs/retro.md`; `ruff`.

## Gate status

Not a phase gate: a readiness pass. The five tickets against the ship-loop pre-build checklist:

| Box                                              | Result                                                                                                                       |
| ------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------- |
| Glossary terms are defined                       | Holds: region, hex, territory, seat hex, banner, city label, enlargement chip, zoom tier, settlement core, marker, layer     |
| Locked decisions are in an ADR or the spec       | Holds, but for EarthCiv (Renzo-only item 2)                                                                                  |
| Stories and acceptance are behaviour             | Holds: 15, 7, 8, 6 and 4 acceptance rows, each with a "fails when"                                                              |
| Out of scope is explicit                         | Holds                                                                                                                        |
| Finish line is a list of commands                | Holds; `npm run perf`, `npm run size` and `npm run shots` are new scripts the tickets create                                                 |
| Blocked-by is named                              | Holds                                                                                                                        |
| A fresh agent could build it without asking      | See "Independent read" below                                                                                                 |
| What is left to the builder is mechanical        | Holds for 4.2a. 4.2b to 4.2e match a mock, which is partly taste: Renzo's eyeball check and the fidelity pass cover it       |
| The prototype pick is recorded where there is UI | Holds: direction C, DESIGN.md, `design/mock.html` (ADR-0013)                                                                 |
| Type is AFK                                      | Holds                                                                                                                        |

**Independent read.** One Opus subagent read the tickets as the builder, read-only, and recomputed their numbers from the site files. Every number it recomputed matched: the edge counts, the six fills, the Gold fills, the views, the name counts, the legend's values. It found nineteen gaps, and all are answered in the tickets as committed. The larger ones: Next.js 16 no longer prints the first-load size, so 4.2e sizes it with its own script; DESIGN.md puts the selection under names, which two canvases cannot do, so 4.2c adds a names canvas; names had no collision rule at the city tier; the phone's top band was 48 px where the bar and chips take 96; the badge icon had no position; the perf run pushed against the pan limit; and 4.2d was too big for one session, so it is now 4.2d and 4.2e. The fixed tickets were not read a second time by a fresh agent. Its own list of what it did not check: whether Playwright's wheel works under phone emulation, `zod` 3 against 4, and how Next.js 16 reads the query string in a static export.

**Not checked:**

- No ticket was built or tried. The golden numbers come from one implementation of DESIGN.md's rules, Fable's; 4.2a's tests will be the second.
- Whether the frame-time targets can be met on Canvas 2D with 12,064 cells. 4.2b measures it first and stops if they cannot.
- `design/mock.html` was searched for the points the tickets rule on, not read in full.
- The expected pixel in 4.2b's row 2 for the settlement core assumes ordinary 8-bit blending of `lights` at 0.88 over the hex's fill.

## Gotchas found this session

- Two expected values written from mental arithmetic were wrong. Every number in an acceptance row should come from a script's output.
- The mock's coordinates are the site files' own: x = q + r ÷ 2, y = r × √3 ÷ 2, in hex widths.
- `regions.v1.json` is 178 KB of the 238 KB gzipped, and the map needs it for state borders and names, so it is fetched at mount with the rest.
