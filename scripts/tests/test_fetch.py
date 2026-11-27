import hashlib
import json
from datetime import date

import httpx
import pytest

from ozciv.fetch import (
    Manifest,
    ManifestEntry,
    ManualDownloadMissing,
    fetch_sources,
)
from ozciv.sources.base import Download, Source

RETRIEVED = date(2026, 11, 28)
PAYLOAD = b"SA3_CODE_2021,SA3_NAME_2021\n11703,Sydney Inner City\n"


class FakeSource(Source):
    id = "fake-abs"
    publisher = "Australian Bureau of Statistics"
    licence = "CC BY 4.0"
    reference_period = "2021"

    def __init__(self, downloads):
        self._downloads = downloads

    def downloads(self):
        return self._downloads

    def parse(self, raw_dir):
        raise NotImplementedError


def client_returning(status=200, body=PAYLOAD, seen=None):
    def handler(request):
        if seen is not None:
            seen.append(request)
        return httpx.Response(status, content=body)

    return httpx.Client(transport=httpx.MockTransport(handler))


def scripted(filename="sa3.csv"):
    return Download(url=f"https://example.test/{filename}", filename=filename)


# --- script downloads ---


def test_script_download_writes_the_file_and_records_its_checksum(tmp_path):
    source = FakeSource([scripted()])
    manifest = fetch_sources([source], tmp_path, client_returning(), RETRIEVED)

    assert (tmp_path / "fake-abs" / "sa3.csv").read_bytes() == PAYLOAD
    [entry] = manifest.entries
    assert entry == ManifestEntry(
        source_id="fake-abs",
        file="fake-abs/sa3.csv",
        url="https://example.test/sa3.csv",
        bytes=len(PAYLOAD),
        sha256=hashlib.sha256(PAYLOAD).hexdigest(),
        licence="CC BY 4.0",
        publisher="Australian Bureau of Statistics",
        reference_period="2021",
        retrieved="2026-11-28",
        method="script",
    )


def test_requests_identify_the_client_honestly(tmp_path):
    seen = []
    fetch_sources([FakeSource([scripted()])], tmp_path, client_returning(seen=seen), RETRIEVED)
    assert seen[0].headers["user-agent"].startswith("ozciv-pipeline/")


def test_http_error_raises_and_leaves_no_partial_file(tmp_path):
    with pytest.raises(httpx.HTTPStatusError):
        fetch_sources([FakeSource([scripted()])], tmp_path, client_returning(status=404), RETRIEVED)
    assert not list(tmp_path.rglob("sa3.csv*"))


# --- manual downloads ---


def test_manual_download_already_in_place_is_checksummed_not_fetched(tmp_path):
    (tmp_path / "fake-abs").mkdir()
    (tmp_path / "fake-abs" / "pack.zip").write_bytes(PAYLOAD)
    seen = []
    download = Download(url="https://example.test/pack.zip", filename="pack.zip", manual=True)

    manifest = fetch_sources([FakeSource([download])], tmp_path, client_returning(seen=seen), RETRIEVED)

    assert seen == []
    [entry] = manifest.entries
    assert entry.method == "manual"
    assert entry.sha256 == hashlib.sha256(PAYLOAD).hexdigest()


def test_missing_manual_download_says_where_to_get_it_and_where_to_put_it(tmp_path):
    download = Download(url="https://example.test/pack.zip", filename="pack.zip", manual=True)
    with pytest.raises(ManualDownloadMissing) as error:
        fetch_sources([FakeSource([download])], tmp_path, client_returning(), RETRIEVED)
    message = str(error.value)
    assert "https://example.test/pack.zip" in message
    assert "pack.zip" in message


# --- manifest file ---


def test_manifest_is_written_sorted_and_reads_back_equal(tmp_path):
    source = FakeSource([scripted("b.csv"), scripted("a.csv")])
    manifest = fetch_sources([source], tmp_path, client_returning(), RETRIEVED)

    path = tmp_path / "manifest.json"
    text = path.read_text(encoding="utf-8")
    assert text.endswith("\n")
    data = json.loads(text)
    assert data["schema"] == 1
    assert [e["file"] for e in data["entries"]] == ["fake-abs/a.csv", "fake-abs/b.csv"]
    assert Manifest.load(path) == manifest


def test_refetch_replaces_the_entry_for_the_same_file_and_keeps_others(tmp_path):
    fetch_sources([FakeSource([scripted("a.csv"), scripted("b.csv")])], tmp_path, client_returning(), RETRIEVED)
    later = date(2026, 12, 1)
    manifest = fetch_sources(
        [FakeSource([scripted("a.csv")])], tmp_path, client_returning(body=b"new"), later
    )

    by_file = {e.file: e for e in manifest.entries}
    assert set(by_file) == {"fake-abs/a.csv", "fake-abs/b.csv"}
    assert by_file["fake-abs/a.csv"].bytes == 3
    assert by_file["fake-abs/a.csv"].retrieved == "2026-12-01"
    assert by_file["fake-abs/b.csv"].retrieved == "2026-11-28"


def test_missing_manifest_loads_empty(tmp_path):
    assert Manifest.load(tmp_path / "manifest.json").entries == ()
