# HANDOFF — 2026-12-06 — after 6.3a-5 was merged and ticket 6.3a-6 was cut (the intro line and Whole map; Opus-ready)

## State now

- **6.3a-5 is merged:** pull request 68; `main` is at `fe0f7bf`, and the host serves it. Fable asked the host after the merge: `/about` and `/regions` carry the ruled descriptions and tags (28 checks), and the whole host check (181) passes again.
- **6.3 part d has begun.** Renzo's minute on his phone, 2026-12-06: it is not obvious what the site is, and a region page has no way back to the whole map. Fable confirmed both on the live site. He asked whether a higher Housing score means more pressure: it does, and the panel says so under the strip.
- **Ticket 6.3a-6 is cut** on `p6/6.3a-6-first-minute` (from `main` at `fe0f7bf`; the ticket only, not pushed): the intro line, the Whole map control and the wordmark as a link. Its build goes on the same branch. The sections from "Acceptance rows" to "What was not verified" below are 6.3a-5's record, kept until 6.3a-6's hand-off replaces this file.

## Acceptance rows

| Row | Result | Evidence |
| --- | --- | --- |
| 1 | Pass | Written first and run red against a build of the unchanged pages (`about.html`: description was the layout's "A hex-grid strategy map of Australia, built from public data."). After the change: `npx playwright test e2e/region-pages.spec.ts -g "row 1\|row 5"` 2 passed |
| 2 | Pass | 5.2c's row 5 (`acceptance row 5: title and share tags`), unedited, passed in the same run and in the full suite |
| 3 | Pass | Finish line below; `npm run shots` 48 passed and `git status` showed no picture changed; review below |

## Finish line

`npm run format:check`, `lint`, `typecheck`, `test` exit 0; `npm run build` exit 0; `npm run test:e2e` exit 0: 417 passed, 329 skipped, none failed (one more pass than part c's 416: the new row).

## Review (the `review` skill: code-quality, security and spec agents on the diff)

- Critical, Warning: none on any axis. Spec audit: no gaps, drift or mismatches; both sentences letter for letter.
- Info, left as is: the card's `{ url, width, height }` is now written on three pages and each title twice (as the ruling shapes it; a shared constant would be a refactor beyond the ticket). Row 1's `og:url` check is "ends with `/about`", as ruling 2 words it. "340" is hard-coded in the regions sentence, as in `HOME_DESCRIPTION` (Fable's words).

## Fable's check, 2026-12-06

Made with Fable's own script (`p6-check-scripts/fable-6.3a-5/tags.mjs`), written before the build handed off and run red on `main` first (30 fails, all on the two pages). On `a5b1c46`, with no build session working:

- **1,088 checks, all pass.** A build of the branch against a build of `main` at `dc0d251`, both made with the host's address. The two pages carry ruling 1's sentences and ruling 2's tags, each once, the same `og:` and `twitter:` tags as the home page has, and no canonical link. The other 343 pages carry `main`'s title, metas and links; all 345 pages read as on `main`, word for word; the 353 files that are not pages or payloads (data, share images, sitemap, icon) are `main`'s byte for byte. Each sentence is in `src/lib/share.ts` once and nowhere else in `src`.
- **The page payloads** (`.txt`) all differ from `main`'s by the build's own id and nothing else (three read side by side); the two pages' payloads carry the sentence too, so a visitor who arrives by a click inside the site gets the same description.
- **CONTRIBUTING's eight checks, run again:** all exit 0. `test` 487 passed; `test:e2e` 417 passed; `pytest` 604 passed. `npm run shots` 48 passed and changed no picture.
- **The diff read:** six files, the code as the ticket's notes shape it. No finding.

## What was not verified

- The tags on the deployed site: that is Fable's after-merge check (part c's row 4 on these two addresses). `host-two.mjs`, beside the script above, is written for it and fails today as it should.

## Next session

- On Renzo's click, the build of 6.3a-6 (Opus) on `p6/6.3a-6-first-minute`; then Fable's check, and on Renzo's word its push and pull request.
- Then the rest of part d (Renzo) and 6.4.

## Tier-tagged open items

- **Still-needs-Fable:** none.
- **Opus-ready:** 6.3a-6 (cut 2026-12-06 on Renzo's word). The "Opus-ready, later" list in `docs/AUDIT.md` §10 is unchanged.
- **Renzo-only:**
  1. The click that starts 6.3a-6's build; later the word to push it. The sentence in its ruling 2 is Fable's words: his review is in its pull request.
  2. **His checks, carried to 6.3 part d** (his minute on his phone is done: 6.3a-6): a real trackpad; the frame gap on his phone; a share card where Housing is 10 (A10); the screen reader if he wants it; an iPad (B2) and Safari on a Mac (B7) if he has them.
  3. **The five architecture proposals** (`docs/AUDIT.md` §8): approve each or none. Fable's advice: none before the launch; then 3 and 2.
  4. **Dependabot alerts are off** on the repository (C2). Fable's advice: turn them on.
  5. **The two old commits** that hold the home-network address and the account path (C3): rewriting them is a force-push. Fable's advice: leave them; the address is a private one and says little.
  6. **`docs/decisions/0011-data-licence-rule.md`** is still "proposed", and its one check of the cyclone data's terms is not made (C4).
  7. **`numpy`, `shapely` and `pyproj`** are imported and not declared; PLAN §4.4 does not list `numpy` (D4).
  8. **`DATA_AUDIT.md`'s empty Grid table** (F3): before a post links there.
  9. **`task-progress.md`** and two prompt files under `docs/` (F6): keep or delete.
  10. **Unchanged from earlier hand-offs:** at 6.3, the domain, the Vercel project and the share previews; before 6.4, the name; the two things Fable ruled in 6.1d that he can overrule, and 6.1d's ruling 12; the retro entries marked `proposed`; the older list in `docs/handoff-archive/2026-12-05-after-6.0-lighthouse.md`, item 6.
  - Items 2 to 10 are carried unchanged from `docs/handoff-archive/2026-12-06-after-6.2-audit.md`. Two notes beside them, not edits: of item 10, the domain and the Vercel project are now done (part b) and the share previews remain; item 2's iPad check is to be made with total canvas memory in mind (6.3a-2's hand-off).

### Part d's checks (carried unchanged from `docs/PHASES.md`, each to be answered done or not done)

- Done 2026-12-06, his own minute as a stranger on his phone: not obvious, and no way back from a region page. Ticket 6.3a-6.
- A real trackpad on the desktop map: a two-finger scroll and a pinch.
- The frame gap on his phone: a slow drag across the map, watching for a stutter.
- One share card where Housing is 10: is it clear that 10 is the most pressure (AUDIT A10).
- If he wants it: five minutes with his phone's screen reader on a region page.
- If he has one: the site on an iPad (AUDIT B2), and Tab through Data & Sources in Safari on a Mac (AUDIT B7).
- From the session table's row d: LinkedIn's Post Inspector and a draft post on X for `/` and three region pages; the site on his own phone; his yes before any post.

## Gate status (Phase 6)

| Check | Result | Evidence |
| --- | --- | --- |
| 6.3 part c | Merged | Pull requests 66 and 67; `main` at `dc0d251` |
| 6.3a-5 | Merged; its tags checked on the host | Pull request 68 |
| 6.3a-6 | **Cut; Opus-ready** | `docs/PHASES.md` |
| 6.3 part d | Begun: Renzo's minute on his phone | State now |
| 6.4 | Not run | |

## Gotchas found this session

- None new. Carried: the host serves `/_next/static/` under `/_next/static/immutable/chunks/`; a processor sample before Lighthouse is refused by the permission classifier.
