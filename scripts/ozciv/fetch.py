"""Download raw files, checksum them and keep data/raw/manifest.json current (PLAN §4.2).

The manifest is committed and the site's Receipts drawer is generated from it, so every file the
pipeline uses must pass through here.
"""

from __future__ import annotations

import hashlib
import json
import time
import zipfile
from collections.abc import Iterable
from dataclasses import asdict, dataclass, replace
from datetime import date
from pathlib import Path
from typing import Literal

import httpx

from ozciv import __version__
from ozciv.sources.base import Download, Source

MANIFEST_NAME = "manifest.json"
MANIFEST_SCHEMA = 1
REPO_URL = "https://github.com/willrenzo39/OzCiv"
USER_AGENT = f"ozciv-pipeline/{__version__} (+{REPO_URL}; open-data map of Australia; python-httpx)"
CHUNK = 1 << 16
RETRY_PAUSE_S = 10
"""The pause before retrying an answer of 500 or above (PHASES 3.1f, ruling 3)."""
CKAN_HOST = "data.gov.au"
"""The one host a looked-up CSV resource may live on (PHASES 3.1c, ruling 2)."""


class ManualDownloadMissing(FileNotFoundError):
    """A file marked manual is not in place yet."""


class DownloadInvalid(ValueError):
    """A file arrived but does not open as its type (ABS sometimes serves truncated files with 200)."""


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
        problem = _problem(target)
        if problem:
            raise DownloadInvalid(f"{source.id}: {target} {problem}")
    else:
        if download.ckan_package:
            download = replace(download, url=_ckan_csv_url(client, download))
        _download_verified(client, download, target)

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


def _ckan_csv_url(client: httpx.Client, download: Download) -> str:
    """The address of the package's one CSV resource; anything else is an error (ruling 2)."""
    response = client.get(download.url, headers={"user-agent": USER_AGENT})
    response.raise_for_status()
    resources = response.json()["result"]["resources"]
    csvs = [r["url"] for r in resources if str(r.get("format", "")).strip().upper() == "CSV"]
    if len(csvs) != 1:
        raise ValueError(f"{download.ckan_package}: expected one CSV resource, found {len(csvs)}")
    # The address comes from a remote reply and is recorded in the committed manifest, so it must
    # stay on the publisher's own host, over https.
    url = httpx.URL(str(csvs[0]))
    if url.scheme != "https" or url.host != CKAN_HOST:
        raise ValueError(f"{download.ckan_package}: CSV resource {url} is not https on {CKAN_HOST}")
    return str(url)


def _download_verified(client: httpx.Client, download: Download, target: Path) -> None:
    """Download, check the file opens as its type, retry once (PLAN §6.8), then give up.

    The one retry also covers a server error (an answer of 500 or above), after a pause
    (PHASES 3.1f, ruling 3). Any other HTTP error ends the download at once."""
    problem = ""
    for attempt in range(2):
        try:
            problem = _download(client, download, target)
        except httpx.HTTPStatusError as error:
            if attempt or error.response.status_code < 500:
                raise
            time.sleep(RETRY_PAUSE_S)
            continue
        if not problem:
            return
    raise DownloadInvalid(f"{download.url}: {problem} (after one retry)")


def _download(client: httpx.Client, download: Download, target: Path) -> str:
    """Stream to a .part file and rename only if it opens; return the problem, or "" if none.

    A failure of any kind leaves nothing behind.
    """
    target.parent.mkdir(parents=True, exist_ok=True)
    partial = target.with_name(target.name + ".part")
    headers = {"user-agent": USER_AGENT, **dict(download.headers)}
    try:
        with client.stream("GET", download.url, headers=headers) as response:
            response.raise_for_status()
            # Content-Length counts encoded bytes, so it is only comparable when unencoded.
            declared = None
            if response.headers.get("content-encoding", "identity") == "identity":
                declared = response.headers.get("content-length")
            with partial.open("wb") as out:
                for chunk in response.iter_bytes(CHUNK):
                    out.write(chunk)
        size = partial.stat().st_size
        if declared is not None and int(declared) != size:
            return f"truncated: {size} of {declared} bytes"
        problem = _problem(partial, target.suffix)
        if problem:
            return problem
        partial.replace(target)
        return ""
    finally:
        partial.unlink(missing_ok=True)


def _problem(path: Path, suffix: str | None = None) -> str:
    """Why the file does not open as its type, or "" if it does."""
    suffix = (suffix or path.suffix).lower()
    if path.stat().st_size == 0:
        return "is empty"
    if suffix in {".zip", ".xlsx"}:
        try:
            with zipfile.ZipFile(path) as z:
                bad = z.testzip()
        except zipfile.BadZipFile:
            return f"does not open as {suffix}"
        return f"has a corrupt member {bad}" if bad else ""
    if suffix in {".json", ".geojson"}:
        try:
            json.loads(path.read_bytes())
        except ValueError:
            return f"does not parse as {suffix}"
    return ""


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
    "DownloadInvalid",
    "ManualDownloadMissing",
    "fetch_sources",
    "make_client",
]
