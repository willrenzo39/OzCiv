"""Source registry. Session 1.2 adds one module per Tier A source and lists it here."""

from ozciv.sources.base import Download, Source

SOURCES: dict[str, type[Source]] = {}

__all__ = ["SOURCES", "Download", "Source"]
