---
status: accepted
date: 2026-11-28
decided-in: session 1.0 (D9)
---

# Build our own; do not fork Karpathy's map

OzCiv is written from scratch. The obvious path was to fork usaciv, the open-source US map that inspired it. We rejected that because usaciv is about 45,000 lines generated in seven hours around US county data, and auditing it would cost more than writing the roughly 15% we need. It also has no seating step: it is a pure geographic grid with a separate city view, which would leave many of our regions without a hex. Session 4.2 reads the open-source EarthCiv fork for rendering technique only, and copies nothing. The About page credits Karpathy by name.

## Considered options

- Fork usaciv: rejected, for the reasons above.
