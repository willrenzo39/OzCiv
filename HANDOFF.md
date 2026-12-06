# HANDOFF — 2026-12-06 — after the build of 6.3a-6 (the intro line, Whole map, the wordmark as a link)

## State now

- **6.3a-6 is built** on `p6/6.3a-6-first-minute` and committed there (not pushed). `main` is still at `fe0f7bf`; the host serves it.
- What a visitor sees: on `/`, a card at the map's top left with ruling 2's sentence and a close button; under it a "Whole map" link whenever the address names a region or carries `v`. Pressing it, or the top bar's wordmark (now a link in the `h1`), clears the selection and flies to the national view with no page load.
- Code: `src/components/map/FirstMinute.tsx` (new: the column, the card, the link), `HexMap.tsx` (the state and the presses), `controller.ts` (`wholeMap()`, and the `address` listener that `writeUrl` calls with its own judgment), `TopBar.tsx` (the wordmark link; `Hexagon` takes a size). Docs: `docs/DESIGN.md` §3.6 and §8, `docs/GLOSSARY.md`. Tests: `e2e/first-minute.spec.ts`.
- The previous hand-off (6.3a-5's record, and the full Renzo-only list) is `docs/handoff-archive/2026-12-06-after-6.3a-5.md`.

## Acceptance rows

Red first: against a build of the unchanged code, `e2e/first-minute.spec.ts` gave 26 failed, 3 passed. The three that passed were row 8's failed-page checks: neither control existed yet, so "neither is shown" held. Green after the change: 32 passed, including one check added after review (below).

| Row | Result | Evidence |
| --- | --- | --- |
| 1 | Pass | Reads `out/`: the sentence is once in `index.html`'s visible text, inside `intro`, with no `whole-map`; the Sydney page has no `intro` and one `whole-map` link to `/` reading "Whole map"; About, All regions and 404 hold neither |
| 2 to 8 | Pass | `6.3a-6 row N` at 390×844, 1,024×768 and 1,440×900 (desktop project; they set the window's size) |
| 3, extra | Pass | `6.3a-6 row 3: a selection beside the open panel leaves it`, added for review finding M1 and run red before the fix |
| 9 | Pass | The finish line below; shots below; the docs check (`6.3a-6 row 9`); the review below |

## Finish line

From one fresh build: `format:check`, `lint`, `typecheck` exit 0; `test` 487 passed; `build` exit 0; `test:e2e` 449 passed, 361 skipped, none failed. `npm audit --audit-level=high`: 0 vulnerabilities. `npm run lighthouse` was not run (Fable's).

## Earlier tests changed

- `e2e/chips.spec.ts`, "4.2g acceptance row 3: swipes go where they should" (phone project). **Reason: the line lies where a test works.** Its last drag starts 12 px under the chip row, where the intro line now is. The line is now put away first with its close button; the press did not move. No other earlier test failed.

## Pictures (`npm run shots`: 48 passed)

No picture of a share card, About or All regions changed. 35 others changed. A pixel diff against `HEAD` puts every change inside the column's place at the map's top left (from 10,94 on a phone, 14,100 compact, 186,66 desktop), and nothing in the wordmark's area. The one exception is `390x844-menu.png`: it has 17 more pixels by the menu's shadow, each off by 1 in one channel (render noise).

- `reports/panel/`: 1024x768-compare, -search-syd, -sydney-money, -sydney; 1440x900-bends, -christmas-housing, -compare, -picking, -search-syd, -sources, -sydney-money, -sydney; 390x844-compare, -menu, -search-syd, -sydney-half, -sydney-peek; 888x378-compare, -sydney.
- `reports/renderer/`: 1024x768-gold, -insets, -national, -sydney; 1279x800-national; 1280x800-national; 1440x900-gold, -insets, -national, -sydney; 390x844-gold, -insets, -national, -sydney; 899x800-national; 900x800-national.
- The line shows on the `national`, `gold`, `insets` and `bends`/`sources` pictures; Whole map on the region and compare ones. On `search-syd` and `menu` the list covers part of the line.

## Review (the `review` skill: quality, security and spec agents on the diff; then `renzo-security`)

- **Fixed, Critical (quality C1 = spec M1):** any selection the visitor made put the line away, including one made beside the open panel. Ruling 3 says only "the first selection of a region made while it shows" does. Now gated on whether the line shows; there is an extra row 3 check for it.
- **Fixed, Info:** a second wordmark press during the Whole map fly restarted the fly; now it changes nothing. The press comment now says the focus moves only when the press did something.
- **Security** (agent and `renzo-security`): no Critical, no Warning. No storage or cookie writes, no new HTML injection, fixed `href="/"`, no new dependency.
- **Info, left as is:**
  - `wholeMap()` repeats `flyTo`'s fly set-up; a shared helper would be a refactor beyond the ticket.
  - In Safari a mouse press does not focus the link, so the focus stays where it was. That is ruling 4's "if the focus was on it".
  - Before the map is awake, both links load `/` and drop the layer, as ruling 4 allows.
  - The component is named `FirstMinute` after the branch slug; the glossary terms are Intro line and Whole map.
  - Row 2's body repeats the steps that row 4 reuses.
- **Spec drift the auditor listed, all mechanical:**
  - Clicks other than the main button are left to the browser too.
  - The first word copies the wordmark's tracking and stretch, at 13 px.
  - Sizes the ticket leaves open: Whole map's 13 px text, the "×" at 19 px, the card's padding.
  - DESIGN's "(added …)" tag sits after the bullet's last full stop. The ruling quotes the tag separately; elsewhere in DESIGN the tag sits before the full stop.

## Readings taken (the spec was not explicit; Fable to confirm in the check)

1. **The wordmark moves the focus to the map element**, as Whole map does, when the press does something. The basis is ruling 5 ("does what ruling 4's press does") and row 7 ("gives row 6's end state", which includes the focus). On a fresh `/` nothing changes, so the focus stays on the link.
2. **`/?r=` read on load does not put the line away.** Ruling 3's triggers are a press, a result or an arrow key. So after that panel closes, the line shows, as on a region page.
3. **Whole map rises to the column's top when the line goes.** Each child takes only its own room. "Under the intro line's place" could also mean it keeps its place.
4. **The column's right edge stops 10 px short of the panel** (`right-[414px]` from 900 px). The pill stops at 466 px there, because it clears the zoom buttons too. The ticket's numbers say 10 px from the panel.

## Next session

- Fable's check of 6.3a-6 (with its own script, and Lighthouse); then, on Renzo's word, the push and the pull request. Renzo reviews ruling 2's sentence there.
- Then the rest of part d (Renzo) and 6.4.

## Tier-tagged open items

- **Still-needs-Fable:** the four readings above (confirm or rule otherwise).
- **Opus-ready:** none new. The "Opus-ready, later" list in `docs/AUDIT.md` §10 is unchanged.
- **Renzo-only:** the word to push 6.3a-6 after Fable's check. Items 2 to 10 are unchanged: see `docs/handoff-archive/2026-12-06-after-6.3a-5.md`, "Renzo-only", with part d's checks listed under it.

## Gate status (Phase 6)

| Check | Result | Evidence |
| --- | --- | --- |
| 6.3a-5 | Merged; its tags checked on the host | Pull request 68 |
| 6.3a-6 | **Built; awaiting Fable's check** | This file; branch `p6/6.3a-6-first-minute` |
| 6.3 part d | Begun: Renzo's minute on his phone | Archived hand-off |
| 6.4 | Not run | |

## Gotchas found this session

- Python's text mode on this PC writes CRLF; the repository is LF. Writing a file through Python's `open(..., "w")` turned four files into CRLF (caught by `tr -cd '\r'`, fixed with `sed -i 's/\r$//'`). Use `newline=""`.
