---
status: accepted
date: 2026-12-07
decided-in: proposed 2026-11-28 in the retrofit after session 1.2; accepted by Renzo on 2026-12-07 with one named exception, IBTrACS
---

# Ship only data that anyone may reuse, including commercially

PLAN §6 says every source is "openly licensed" but never says what that excludes. Session 1.2 had to decide: the national rainfall grids (source C1) are CC BY-NC 4.0, and the session cut them as not open. The site is free and carries no ads, so showing non-commercial data would be legal today. The cut therefore rests on a rule nobody had written down.

The rule: a source ships only if its licence lets anyone redistribute the derived data, with attribution, for any purpose including a commercial one. CC BY in any version, CC0 and public domain pass. Non-commercial and no-derivatives licences do not. There are three reasons. The derived data is committed to a public, MIT-licensed repository, so other people will reuse it. The longer-term intent is a playable game, which may be sold. And a builder can check one plain rule without asking.

## Consequences

- C1 stays cut. Its files also stop at 2020.
- This is the test for the terms page Renzo has to read in a browser: the Bureau of Meteorology's (Köppen climate file). NASA FIRMS (fire hotspots) was the second, until Renzo cut that source on 2026-11-28.
- The ABS, Geoscience Australia, Wikidata and data.gov.au sources already ruled "go" pass: they are CC BY or CC0.
- IBTrACS (cyclone tracks) is the edge case, and the one exception: see below.

## The one exception: IBTrACS (cyclone tracks)

IBTrACS does not pass the rule on its own words, and it is kept. Renzo decided this on 2026-12-07, after the check this record asked for was made.

What NOAA's pages say, read on 2026-12-07. Every address is in the `DATA_AUDIT.md` field note of that date, "The cyclone tracks' terms, checked against NOAA's pages".

- **No licence is named**, on the product page or in the dataset's metadata record. The record asks for two citations and gives liability notices.
- **Full and open access.** The product page's "Terms of Use" says the data usage policy "follows the World Data Center for Meteorology (WDC), which provides full and open access to the data", and that the data is open for distribution "to contribute to global tropical cyclone research".
- **WMO Resolution 40 is the guide for commercial use.** The same paragraph says: "We also use the World Meteorological Organization's Resolution 40 policy as the guide for commercial use of IBTrACS data." That resolution lets a contributing country set conditions on commercial re-export. NOAA states none for this dataset.

Why it is kept:

- A free site is inside those terms on any reading.
- OzCiv ships no track. It ships counts made from the tracks: storms at cyclone strength within 100 km of each region and each hex since 1980.
- The two citations NOAA asks for are carried with the source in `sources.v1.json`, which the Data & Sources drawer shows.

The condition: **before any paid version, Renzo gets NCEI's answer on commercial use in writing.** Until then the cyclone layer stays as it is. Met on 2026-12-11: see "NCEI's answer" below.

No other source has an exception.

## NCEI's answer (added 2026-12-11)

On 2026-12-11 Renzo asked NCEI in writing whether the derived cyclone counts can be used in a paid product, and whether any contributing centre sets conditions, the Bureau of Meteorology in particular. J. Eric Freeman (Physical Scientist, User Engagement Services, NCEI) replied the same day: "There are no restrictions on using this data. Our only request is that you cite it properly as the source for your work using the citation options listed on the dataset information page."

- What it allows: use with no restrictions, as long as the data is cited. This covers a paid version.
- What it asks: citation as listed on the IBTrACS product page. The two citations are already in `sources.v1.json`.
- What it doesn't say: it doesn't answer the Bureau of Meteorology question separately.

The paid-version condition is met. The reply is kept in Renzo's mail.

## Had Renzo decided otherwise

If non-commercial data is allowed, C1 could come back as a drought layer ending in 2020. It would still need two more libraries, and the repository would then hold data that its own MIT licence does not cover.
