"""Download raw files, checksum them and keep data/raw/manifest.json current (PLAN §4.2).

The manifest is committed and the site's Receipts drawer is generated from it, so every file the
pipeline uses must pass through here.
"""

from __future__ import annotations

import hashlib
import json
from collections.abc import Iterable
from dataclasses import asdict, dataclass
from datetime import date
from pathlib import Path
from typing import Literal

import httpx

from ozciv import __version__
from ozciv.sources.base import Download, Source

MANIFEST_NAME = "manifest.json"
MANIFEST_SCHEMA = 1
USER_AGENT = f"ozciv-pipeline/{__version__} (open-data map of Australia; python-httpx)"
CHUNK = 1 << 16


class ManualDownloadMissing(FileNotFoundError):
    """A file marked manual is not in place yet."""


@dataclass(frozen=True)
class ManifestEntry:
    source_id: str
    file: str
    """Path relative to data/raw/, with forward slashes."""
    url: str
    bytes: int
    sha256: str
    licence: str
    publisher: str
    reference_period: str
    retrieved: str
    """ISO date the file was downloaded."""
    method: Literal["script", "manual"]


@dataclass(frozen=True)
class Manifest:
    entries: tuple[ManifestEntry, ...] = ()

    @classmethod
    def load(cls, path: Path) -> Manifest:
        if not path.exists():
            return cls()
        data = json.loads(path.read_text(encoding="utf-8"))
        if data.get("schema") != MANIFEST_SCHEMA:
            raise ValueError(f"{path}: unsupported manifest schema {data.get('schema')!r}")
        return cls(tuple(ManifestEntry(**e) for e in data["entries"]))

    def upsert(self, new: Iterable[ManifestEntry]) -> Manifest:
        """Replace entries for the same file, keep the rest, sort by file path."""
        by_file = {e.file: e for e in self.entries}
        by_file.update((e.file, e) for e in new)
        return Manifest(tuple(by_file[k] for k in sorted(by_file)))

    def write(self, path: Path) -> None:
        payload = {"schema": MANIFEST_SCHEMA, "entries": [asdict(e) for e in self.entries]}
        text = json.dumps(payload, indent=2, ensure_ascii=False) + "\n"
        path.write_text(text, encoding="utf-8", newline="\n")


def fetch_sources(
    sources: Iterable[Source],
    raw_dir: Path,
    client: httpx.Client,
    retrieved: date,
) -> Manifest:
    """Fetch every download of every source, then write the updated manifest."""
    raw_dir.mkdir(parents=True, exist_ok=True)
    manifest_path = raw_dir / MANIFEST_NAME
    entries = [
        _fetch_one(source, download, raw_dir, client, retrieved)
        for source in sources
        for download in source.downloads()
    ]
    manifest = Manifest.load(manifest_path).upsert(entries)
    manifest.write(manifest_path)
    return manifest


def make_client() -> httpx.Client:
    return httpx.Client(follow_redirects=True, timeout=httpx.Timeout(60.0, connect=15.0))


def _fetch_one(
    source: Source, download: Download, raw_dir: Path, client: httpx.Client, retrieved: date
) -> ManifestEntry:
    target = raw_dir / source.id / download.filename
    if download.manual:
        if not target.exists():
            raise ManualDownloadMissing(
                f"{source.id}: download {download.url} by hand and save it as {target}"
            )
    else:
        _download(client, download.url, target)

    size, digest = _checksum(target)
    return ManifestEntry(
        source_id=source.id,
        file=target.relative_to(raw_dir).as_posix(),
        url=download.url,
        bytes=size,
        sha256=digest,
        licence=source.licence,
        publisher=source.publisher,
        reference_period=source.reference_period,
        retrieved=retrieved.isoformat(),
        method="manual" if download.manual else "script",
    )


def _download(client: httpx.Client, url: str, target: Path) -> None:
    """Stream to a .part file and rename on success, so a failure leaves nothing behind."""
    target.parent.mkdir(parents=True, exist_ok=True)
    partial = target.with_name(target.name + ".part")
    try:
        with client.stream("GET", url, headers={"user-agent": USER_AGENT}) as response:
            response.raise_for_status()
            with partial.open("wb") as out:
                for chunk in response.iter_bytes(CHUNK):
                    out.write(chunk)
        partial.replace(target)
    finally:
        partial.unlink(missing_ok=True)


def _checksum(path: Path) -> tuple[int, str]:
    digest = hashlib.sha256()
    size = 0
    with path.open("rb") as f:
        while chunk := f.read(CHUNK):
            digest.update(chunk)
            size += len(chunk)
    return size, digest.hexdigest()


__all__ = [
    "Manifest",
    "ManifestEntry",
    "ManualDownloadMissing",
    "fetch_sources",
    "make_client",
]
