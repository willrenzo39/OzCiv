# OzCiv — Data Audit

The build-in-public log. Two parts: tables the pipeline rewrites on every run, and field notes written by hand that are never overwritten. Structure is defined in [PLAN.md §12](PLAN.md).

---

## Part 1 — Generated tables

Everything between the markers is rewritten by `ozciv audit`. Do not edit by hand. Empty until session 1.2 runs the pipeline for the first time.

<!-- AUTO:BEGIN -->

### Sources
| Id | Dataset | Fetched | Bytes | sha256 (first 12) | Rows read | Rows kept | Regions matched / 340 | Missing values | How fetched |
|---|---|---|---|---|---|---|---|---|---|

### Joins
| Join | Left rows | Matched | Unmatched | Unmatched keys |
|---|---|---|---|---|

### Metrics
| Metric | Regions with a value | Min | P10 | Median | P90 | Max | Flags raised |
|---|---|---|---|---|---|---|---|

### Grid
| Hex width | Land hexes | Land overlap | Regions seated | Districts | Displaced hexes | Repair-pass changes | Enlargement by capital |
|---|---|---|---|---|---|---|---|

### Go / fallback / cut
| Source | Ruling | Reason | Date |
|---|---|---|---|

<!-- AUTO:END -->

---

## Part 2 — Field notes

One entry per surprise: what we expected, what we found, what we did. Newest first.

### 2026-11-28 — Planning reconnaissance

These come from research agents testing live URLs during planning, before any pipeline existed. Each is re-checked by the pipeline in session 1.2.

**There are 340 real SA3 regions, and three different counts in circulation.**
Expected "about 358". Found 359 codes in the ABS allocation file, of which 340 have geometry; the other 19 are non-spatial buckets (people with no usual address, people at sea, and "outside Australia"). The Census CSVs carry 358 rows per table. *Action:* 340 is the number; the pipeline drops non-spatial codes explicitly and logs how many.

**A newer edition of the boundaries already exists and nothing uses it yet.**
ASGS Edition 4 was released 22 July 2026 with 348 SA3s. Every dataset we need, including releases from this month, is still on the 2021 boundaries. *Action:* build on 2021 throughout; treat the June 2027 Census release as the refresh.

**The 2026 Census will not come as DataPacks.**
ABS says a new download tool will replace them. *Action:* each source sits behind one interface so the Census fetchers can be swapped.

**The tax office publishes no SA3 income table.**
Expected to join ATO postcode data. Found postcode and SA4 only, and no official postcode-to-SA3 table. *Action:* use ABS Personal Income in Australia, which is the same tax data already at SA3. Its 2023–24 edition was released the day before this was written.

**Free national house prices exist, at SA3, from ABS.**
Expected to stitch together six state Valuer-General sources. Found that ABS Data by Region carries the median price of established house sales for 331 of 340 SA3s, to the year ended June 2025, through an API that needs no key. *Action:* use it. The nine missing regions are simply absent from the response, with no flag.

**"Rent stress" is not in the Census packs.**
The share of renting households paying over 30% of income is published only through Data by Region, for 2021. *Action:* take it from there.

**Australia has no national flood-history dataset.**
Looked for one across Geoscience Australia, the flood-risk portal and satellite water products. Found local flood studies and raw imagery, nothing harmonised by region. *Action:* show declared flood disasters and label them as declarations.

**The disaster-declaration file starts in 2017, not 2006.**
The dataset title says 2006 onward. The current file runs September 2017 to June 2026, mixes suburb rows in with council rows, and has a date in its file name that changes with each update. *Action:* label the layer 2017–2026; look the file up through the catalogue API each run; keep council rows only.

**The national fire-history dataset mostly measures record-keeping.**
311,984 polygons. Half are prescribed burns. Western Australia has 167,062 records and South Australia 6,490. *Action:* do not use it for a national comparison. Use the 2019–20 Black Summer extent and declared bushfire disasters.

**Small-area farm output ended in 2020–21.**
ABS ceased its agricultural census. The 2020–21 file is the last at SA2, and there is nothing at SA3. *Action:* lead with agriculture's share of jobs; show 2020–21 gross value as a dated figure summed from SA2.

**Some government hosts refuse script clients.**
The Bureau of Meteorology and Geoscience Australia's service host reject the default client name used by command-line tools. The research agents confirmed the files exist by retrying with a browser-style client name. *Action:* the pipeline will not do that. It names itself honestly; where that is refused it uses another publisher of the same data, a published zip, or a recorded one-off download by hand (PLAN §6.7).

**ABS file servers misreport.**
Some downloads arrive truncated with a success code; some report no size in advance; one host answers a size check with a web page but serves the file to a normal request. *Action:* every download is opened and checksummed before it counts, with one retry.

**Karpathy's map uses the same grid idea.**
His US map, posted 26 November 2026, is a real-geography hex grid of about 1,600 km² per hex on an equal-area projection, drawn on plain Canvas. That is within a few kilometres of the hex size chosen here independently, and it settled the renderer choice.
