---
status: accepted
date: 2026-11-28
decided-in: session 1.0 (D6)
---

# Build on the 2021 boundaries and the 2021 Census

Version 1 uses the 2021 boundaries (ASGS Edition 3) and the 2021 Census throughout, with the latest annual series, to 2025, wherever one exists. A newer boundary edition already exists (Edition 4, released 22 July 2026, with 348 SA3s), so this looks out of date. It is the only consistent choice available. Every dataset we use is still published on the 2021 boundaries, including releases from November 2026. The first 2026 Census results are due in June 2027, on the new boundaries, and ABS has said they will not come as DataPacks. Do not mix boundary editions: every join depends on one set of region codes.

## Considered options

- Wait for the 2026 Census: rejected. It delays the project by more than half a year.

## Consequences

- The site must say plainly that its Census figures are from 2021, and lead with the 2025 series where they exist.
- The 2021 Census was taken during lockdowns in Sydney, Melbourne and Canberra, which affects workplace counts there. The About page says so.
- The 2027 refresh means new Census fetchers and a regenerated grid for 348 regions. Each source sits behind one interface so that the refresh replaces modules.
