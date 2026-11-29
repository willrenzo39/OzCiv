---
status: accepted
date: 2026-11-28
decided-in: planning session (PLAN §6.7); built in session 1.2
---

# The pipeline names itself honestly and never poses as a browser

Every download the pipeline makes carries its own client name and the repository address. Where a publisher refuses script clients, we take another route: a different publisher of the same data, a published zip, or a one-off download by hand that the manifest records as manual. Sending a browser's client name would be quicker, and it works: two research agents did exactly that during planning, without being asked. We rejected it. The site's claim is that every number can be traced to its source, and that claim is weaker if a file was taken in a way its publisher blocks. Do not "fix" a 403 by changing the client name.

This rule was part of the plan Renzo approved, in PLAN §6.7. It was not one of the numbered decisions D1 to D10.

## Consequences

- The Bureau of Meteorology refuses our client, including on its copyright page. The Köppen climate file is a manual download, and Renzo reads its terms in a browser.
- NASA's FIRMS terms page also refuses our client, so its terms were a browser check too, until FIRMS was cut on 2026-11-28.
- Geoscience Australia and Wikidata accept the honest client (session 1.2).
- TEQSA and the Australian Institute of Marine Science never answer our client, and Pawsey returns 403 (2026-11-29). Each page is read once in Renzo's browser, by him or by Claude at his request, and the curated lists cite it (PHASES, session 3.1b, ruling 7). TEQSA's `robots.txt` disallows its register, so Renzo reads that one himself.
