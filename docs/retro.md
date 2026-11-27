# Retro

## 2026-11-28 — planning session (Fable)
- **Went wrong:** guessed ABS URL patterns and SA3 table numbers from memory; several were stale (paths moved, rent stress is not a Census table, a new boundary edition exists).
- **Worked:** four Sonnet agents testing live URLs by source family while the architecture was drafted; one finding (Karpathy's renderer) reversed a stack decision before it cost anything.
- **Rule change to propose:** research briefs must say "identify yourself honestly; if a host refuses, report it and stop" — two agents retried blocked hosts with a browser-style client name, which was not asked for.

## 2026-11-28 — session 1.0, ratify decisions (Opus)
- **Went wrong:** `grill-with-docs` delegates to a `grilling` skill that is not installed. The interview ran inline, and its default paths (CONTEXT.md, docs/adr) didn't match this project's (GLOSSARY.md, docs/decisions).
- **Worked:** one decision per question, with the recommendation first. All ten were ratified quickly, and moving the glossary turned up three real term clashes (capital hex, site, territory) before any code used them.
- **Rule change to propose:** fix `grill-with-docs` so it either inlines the grilling loop or points at `grill-me`, and so it takes the glossary and ADR paths from the project.

## 2026-11-28 — session 1.1, scaffold (Opus)
- **Went wrong:** the Next 16 template brought in Google Fonts (a network call at build time), two experimental flags and a typecheck that fails on a fresh tree; and the Playwright browser cache was behind the pinned version.
- **Worked:** a fresh-clone run of every check before the handoff, which proves the committed tree passes and not just the working copy; the tests were written before the code, against a mock HTTP transport, so no network was needed.
- **Rule change to propose:** before writing the "Gate status" section, every Opus build session runs its acceptance checks in a fresh clone of its branch.
