# OzCiv - Marketing Profile

The product profile for OzCiv's launch, in the shape of the `marketing` skill's template. It is the reference for the X thread (`x-thread.md`) and the LinkedIn post (`linkedin-post.md`). Every figure in those drafts and in the proof points below has a row in the figure trace at the end.

---

## Product Overview

### Basic Info

- **Product Name**: OzCiv
- **Tagline**: "Australia in 11,329 hexes, every number sourced" (the home page's title)
- **Website**: https://oz-civ.vercel.app/
- **Category**: An open-source data map, not a product for sale
- **Price**: Free. The code is MIT; each dataset keeps its publisher's licence
- **Launch Date**: Set by Renzo

### What It Is

OzCiv is a map of Australia drawn as a strategy-game board. Each of the 340 regions that the Australian Bureau of Statistics calls SA3 is a territory of hexes, and each carries real public figures, each with its source. Nothing on it is invented: where a figure is missing, the map says so, and why.

### Who It's For

Someone who arrives from X or LinkedIn, usually on a phone, and wants to recognise Australia, find their own region, and learn one true thing about it (PLAN §2.1).

### Core Problem Solved

Public figures about a place are spread across many publishers' tables, and few people go looking. OzCiv puts them on one map, a tap away, each with its period and its source.

### Key Differentiator

Every figure can be traced: its period is beside it and its source is one tap away, every badge shows the rule that decided it, and the map says where it bends the truth.

---

## Target Audience

### Primary Persona

- **Name**: Not named. The visitor of PLAN §2.1
- **Role**: Anyone in Australia curious about where they live
- **Demographics**: Not set. No age or income is assumed
- **Goals**: Find their own region within seconds and learn one true thing about it
- **Frustrations**: Figures about a place are hard to find and hard to trust without a source
- **Where they hang out**: X and LinkedIn, on a phone

### Secondary Persona (optional)

- **Name**: Not named
- **Role**: Someone who builds software
- **Key difference from primary**: Comes to see how a build with an AI pair programmer was run: the written plan, a ticket to a session, and the public log of what went wrong (`docs/retro.md`)

### Anti-Persona (Who it's NOT for)

- Someone who needs detail below a region, live data, or a publisher's own figure for a decision
- OzCiv stops at the SA3 region, its data is fetched once and dated, and its figures are based on the publishers' datasets, not the publishers' own

---

## Voice & Tone

### Brand Personality

- Renzo, in the first person singular, in Australian spelling
- Short sentences that state what is so, as on the About page (`docs/copy/about.md`)
- Plain about limits: says what the map bends and how old its figures are

### Tone by Context

| Context       | Tone                                                                  |
| ------------- | --------------------------------------------------------------------- |
| Landing page  | The site's own words: what it is, then what to do                     |
| Blog posts    | None planned                                                          |
| Emails        | None planned                                                          |
| Social media  | Plain and specific: one region, one figure, its period, the link      |
| Cold outreach | None planned                                                          |

### Vocabulary

**Words to USE**:

- region, hex, territory, yield, badge (`docs/GLOSSARY.md`)
- "public figures, each with its source"
- "strategy game", for the genre
- "Andrej Karpathy's usaciv", for the credit
- "the 2021 Census", wherever a Census figure is quoted

**Words to AVOID**:

- frontier, unclaimed, untamed, conquer, conquest, colony, colonise, settler, pioneer, empire (PLAN §2.3)
- excited, thrilled, proud, humbled, journey, passion, game-changer, revolutionary, unlock, supercharge, delve, leverage, seamless, stunning, powerful
- "official", or the Bureau's own, for OzCiv's figures; no publisher endorses OzCiv
- "first", "only", "best" or "most" about OzCiv; "best" or "worst" about any place
- the name of the Civilization games; the name of any AI model
- any claim about what the site will do for anyone, how many will use it, or money
- the Aboriginal and Torres Strait Islander share of a population, which is not quoted
- exclamation marks, emoji, `#` and `@`

### Example Voice

**How we sound:**

> "Every region gets a tile, even when it is smaller than one 28 km hex. So eleven cities are drawn larger than life, and the country just outside them is drawn smaller." (About, "Where the map bends the truth")

**How we DON'T sound:**

> "Thrilled to launch the first official map that unlocks everything about your suburb!"

---

## Messaging Framework

### Primary Value Proposition

Find your own region on a map of Australia and learn one true thing about it, with its period and its source.

### Supporting Messages

1. **Every figure has a source**: Each figure has its period beside it and its source one tap away.
2. **Nothing is invented**: A missing figure is shown as missing, with the reason.
3. **The map admits what it bends**: Small regions are drawn larger so they stay tappable, and the map says by how much.

### Proof Points

- 340 regions, on their 2021 boundaries, each a territory of hexes (About)
- Australia in 11,329 hexes; a hex is 28 km across and covers 679 km² (the home page's title; About)
- Eleven cities drawn larger than life, and the map says so (About)
- Sydney Inner City, Finance District: "Finance is 21% of the jobs here: 5.8 times the national share." (2021 Census)
- East Pilbara, FIFO Outpost: "Mining is 55% of the jobs here, and 39% of the people counted on Census night live somewhere else." (2021 Census)
- Molonglo, Boomtown: "The population grew 91% in five years." (June 2020 to June 2025)

### Objection Handlers

| Objection                | Response                                                                                                                                                                                                                                      |
| ------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| "Is this official?"      | No. OzCiv's figures are based on the publishers' datasets. OzCiv has aggregated, re-allocated and summarised them, so they are not the publishers' own figures, and no publisher endorses OzCiv. Each figure's source is one tap away (About, "Licences and privacy") |
| "The Census is from 2021." | Yes, and the map says so beside every Census figure. The other figures are the latest of each series its publisher had out in November 2026, when the data was fetched (About, "How it is made")                                          |
| "The cities look too big." | They are. Every region gets a tile, so eleven cities are drawn larger than life. Statistics are always counted on true boundaries; only the drawing bends, and the on-map note gives each city's enlargement (About, "Where the map bends the truth") |

---

## Competitive Landscape

### Direct Competitors

None named, and no claim is made against any other map or tool.

### Indirect Competitors

Two things a reader may already know:

- The Australian Bureau of Statistics' Data by Region, which is one of OzCiv's sources
- Andrej Karpathy's usaciv, a hex map of the United States, which inspired OzCiv

---

## Content Themes

### Pillar Topics

1. One true thing about a region - each of the 340 regions has its own share card, with its badge and one sentence
2. Where the map bends the truth - the enlarged cities, and why the statistics are still counted on true boundaries
3. How it was built - a written plan, a ticket to a session, with Claude Code as an AI pair programmer, and a public log of what went wrong

### Content Angles

- **Problem-focused**: A figure about your region is hard to find; here it is, with its source
- **Solution-focused**: Tap your region, read its badge and its sentence, open the source
- **Aspirational**: None written; no claim about what the site will do for anyone
- **Educational**: What broke in the build and what would be done differently, from `docs/retro.md`

### Hashtags (for social)

Renzo's; none written.

---

## Assets & Resources

### Existing Content

- The About page: https://oz-civ.vercel.app/about
- The repository and its public log of what went wrong: https://github.com/willrenzo39/OzCiv (`docs/retro.md`)

### Brand Assets

- The share cards the build makes: `/share/<slug>/card.png` for each region page and `/share-card.png` for the home page
- The pictures in `reports/`
- Colours, type and the direction ("Screenprint") are in `docs/DESIGN.md`

### Social Profiles

Renzo's; none written.

---

## Success Metrics

### Key Goals

None set. Version 1 has no analytics (PLAN §14), so no target is invented.

### Content KPIs

None set.

---

## Figure trace

One row for each distinct figure in the two drafts and in the proof points. Pages were read from `out/` after `npm run build` on branch `p6/6.4-launch-kit` (from `main` at `9fe18da`). The addresses are given as served. The LinkedIn rows were brought up to date on 2026-12-07 for the post as published.

| Figure as written | Where it is used | Kind | Traced to | Period | Publisher |
| --- | --- | --- | --- | --- | --- |
| 340 regions | Thread post 1; LinkedIn; proof points | Site | `/about` (`out/about.html`): "The 340 regions are the ABS's Statistical Areas Level 3, on their 2021 boundaries." Also `/` (`out/index.html`) description: "Each of 340 regions is a tile carrying real public figures, each with its source." | 2021 boundaries | Australian Bureau of Statistics |
| 2021 (boundaries) | Thread post 1; LinkedIn; proof points | Site | `/about`: "on their 2021 boundaries" | 2021 boundaries | Australian Bureau of Statistics |
| 2021 Census | Thread posts 2, 3 and 7; LinkedIn; proof points; objection handlers | Site | `/about`: "They come from the 2021 Census and from the latest of each other series its publisher had out in November 2026"; each region page: "Of the people counted here at the 2021 Census." | August 2021 | Australian Bureau of Statistics |
| 11,329 hexes | Tagline; proof points | Site | `/` title: "OzCiv: Australia in 11,329 hexes, every number sourced" | None on the page (the frozen grid) | OzCiv (the grid) |
| 28 km hex; 679 km² | Thread post 5; proof points; example voice | Site | `/about`: "A hex is 28 km across and covers 679 km²." and "smaller than one 28 km hex" | None on the page (the frozen grid) | OzCiv (the grid) |
| Eleven cities | Thread post 5; LinkedIn; proof points; example voice; objection handlers | Site | `/about`: "So eleven cities are drawn larger than life, and the country just outside them is drawn smaller." | None on the page (the frozen grid) | OzCiv (the grid) |
| 21% | Thread post 2; proof points | Site | `/r/sydney-inner-city` (`out/r/sydney-inner-city.html`): "Finance is 21% of the jobs here: 5.8 times the national share." Its source note: "Financial and insurance services share of local jobs, August 2021." | August 2021 (written "2021 Census") | Australian Bureau of Statistics |
| 5.8 times | Thread post 2; proof points | Site | `/r/sydney-inner-city`: the same sentence. Its source note: "Financial and insurance services jobs, as a multiple of the national share, August 2021." | August 2021 (written "2021 Census") | Australian Bureau of Statistics |
| 55% | Thread post 3; proof points | Site | `/r/east-pilbara` (`out/r/east-pilbara.html`): "Mining is 55% of the jobs here, and 39% of the people counted on Census night live somewhere else." Its source note: "Mining share of local jobs, August 2021." | August 2021 (written "2021 Census") | Australian Bureau of Statistics |
| 39% | Thread post 3; proof points | Site | `/r/east-pilbara`: the same sentence. Its source note: "Share of people counted on Census night who usually live elsewhere, August 2021." | August 2021 (written "2021 Census") | Australian Bureau of Statistics |
| 91% in five years | Thread post 4; proof points | Site | `/r/molonglo` (`out/r/molonglo.html`): "The population grew 91% in five years." Its row: "Population growth over five years", "June 2020 to June 2025" | June 2020 to June 2025 | Australian Bureau of Statistics |
| 136 tests | Thread post 6; LinkedIn | Build | `docs/retro.md`, "2026-11-28 — session 2.1, grid generator: every check passed and the borders were wrong", Post seed: "passed 136 tests and every invariant" | — | — |
| Up to 150 km | Thread post 6; LinkedIn | Build | The same entry, "What went wrong": "drawn as curves up to 150 km out of place" | — | — |
| One weight | Thread post 6; LinkedIn (written "one setting") | Build | The same entry, "What went wrong": "One term in the seating cost caused it." | — | — |
| A hundredfold | Thread post 6; LinkedIn | Build | The same entry, Post seed: "Fixed by cutting one weight a hundredfold"; `docs/DATA_AUDIT.md` Part 2, "The first grids bent the state borders": "the weight on that term went from 0.05 to 0.0005" | — | — |
| Shares add up to 1 | LinkedIn | Build | `docs/retro.md`, "2026-11-28 — session 3.1a, ABS core: checks that could not fail", "What went wrong": "Each source unit's shares sum to 1" | — | — |
| 26 draft rules | LinkedIn | Build | `docs/retro-rules-draft.md`: "they are gathered here into 26 rules" | — | — |
| Mostly CC BY 4.0 | LinkedIn | Site | `README.md`, "Licence and data": "mostly Creative Commons Attribution 4.0"; `public/data/sources.v1.json`: 13 of its 20 sources carry CC BY 4.0 | — | — |
| MIT licence | LinkedIn | Build | `LICENSE`: "MIT License" | — | — |
