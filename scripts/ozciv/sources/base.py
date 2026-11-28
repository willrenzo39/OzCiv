"""The interface every source module implements (PLAN §4.2).

A source declares what to download and how to parse it. `ozciv.fetch` does the downloading,
checksumming and manifest bookkeeping, so no source module touches the network or the manifest.
"""

from __future__ import annotations

from abc import ABC, abstractmethod
from collections.abc import Sequence
from dataclasses import dataclass
from pathlib import Path
from typing import TYPE_CHECKING, ClassVar

if TYPE_CHECKING:  # pandas arrives with the first real parser (session 1.2)
    import pandas as pd


@dataclass(frozen=True)
class Download:
    """One file a source needs.

    `manual=True` marks a file that cannot be fetched by script (a click-through licence, a
    portal that refuses automated clients). It must be placed in the source's raw folder by hand;
    fetch then only checksums it and records it in the manifest.
    """

    url: str
    filename: str
    manual: bool = False
    headers: tuple[tuple[str, str], ...] = ()
    """Extra request headers, e.g. the Accept header the ABS Data API needs."""


class Source(ABC):
    """A public dataset: where it comes from, under what terms, and how to read it."""

    id: ClassVar[str]
    """Stable id; also the folder name under data/raw/."""
    publisher: ClassVar[str]
    licence: ClassVar[str]
    reference_period: ClassVar[str]
    """The period the data describes, e.g. "2021" for the Census."""
    key: ClassVar[str]
    """The column of `parse()` output holding the region (or mesh-block) code, always as text."""

    @abstractmethod
    def downloads(self) -> Sequence[Download]:
        """The raw files this source needs."""

    @abstractmethod
    def parse(self, raw_dir: Path) -> pd.DataFrame:
        """Read this source's raw files into one tidy table keyed by region, hex or point."""
