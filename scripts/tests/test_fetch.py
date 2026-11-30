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
    pack = zip_bytes()
    (tmp_path / "fake-abs" / "pack.zip").write_bytes(pack)
    seen = []
    download = Download(url="https://example.test/pack.zip", filename="pack.zip", manual=True)

    manifest = fetch_sources([FakeSource([download])], tmp_path, client_returning(seen=seen), RETRIEVED)

    assert seen == []
    [entry] = manifest.entries
    assert entry.method == "manual"
    assert entry.sha256 == hashlib.sha256(pack).hexdigest()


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


# --- session 1.2: download verification, request headers, client name ---


def zip_bytes(name="t.csv", body=b"a,b\n1,2\n"):
    import io
    import zipfile

    buf = io.BytesIO()
    with zipfile.ZipFile(buf, "w") as z:
        z.writestr(name, body)
    return buf.getvalue()


def client_serving(bodies, seen=None):
    """Serve each body in turn, one per request (the last one repeats)."""
    bodies = list(bodies)

    def handler(request):
        if seen is not None:
            seen.append(request)
        body = bodies.pop(0) if len(bodies) > 1 else bodies[0]
        return httpx.Response(200, content=body)

    return httpx.Client(transport=httpx.MockTransport(handler))


def test_client_name_carries_the_repository_address(tmp_path):
    seen = []
    fetch_sources([FakeSource([scripted()])], tmp_path, client_returning(seen=seen), RETRIEVED)
    assert "github.com/willrenzo39/OzCiv" in seen[0].headers["user-agent"]


def test_download_headers_are_sent(tmp_path):
    seen = []
    download = Download(
        url="https://example.test/api",
        filename="dbr.csv",
        headers=(("accept", "application/vnd.sdmx.data+csv"),),
    )
    fetch_sources([FakeSource([download])], tmp_path, client_returning(seen=seen), RETRIEVED)
    assert seen[0].headers["accept"] == "application/vnd.sdmx.data+csv"
    assert seen[0].headers["user-agent"].startswith("ozciv-pipeline/")


def test_a_truncated_zip_is_retried_once_and_the_good_copy_kept(tmp_path):
    good = zip_bytes()
    seen = []
    manifest = fetch_sources(
        [FakeSource([scripted("pack.zip")])], tmp_path, client_serving([good[:-30], good], seen), RETRIEVED
    )
    assert len(seen) == 2
    assert (tmp_path / "fake-abs" / "pack.zip").read_bytes() == good
    assert manifest.entries[0].sha256 == hashlib.sha256(good).hexdigest()


def client_answering(statuses, seen):
    """Answers each request with the next status in turn, the payload with a 200."""
    queue = list(statuses)

    def handler(request):
        seen.append(request)
        return httpx.Response(queue.pop(0), content=PAYLOAD)

    return httpx.Client(transport=httpx.MockTransport(handler))


@pytest.fixture
def pauses(monkeypatch):
    slept = []
    monkeypatch.setattr("ozciv.fetch.time.sleep", slept.append)
    return slept


def test_a_503_is_retried_once_after_ten_seconds(tmp_path, pauses):
    """PHASES 3.1f, ruling 3."""
    seen = []
    fetch_sources([FakeSource([scripted()])], tmp_path, client_answering([503, 200], seen), RETRIEVED)
    assert len(seen) == 2
    assert pauses == [10]
    assert (tmp_path / "fake-abs" / "sa3.csv").read_bytes() == PAYLOAD


def test_a_second_server_error_raises_and_leaves_nothing(tmp_path, pauses):
    seen = []
    with pytest.raises(httpx.HTTPStatusError):
        fetch_sources([FakeSource([scripted()])], tmp_path, client_answering([500, 502], seen), RETRIEVED)
    assert len(seen) == 2
    assert pauses == [10]
    assert not list(tmp_path.rglob("sa3.csv*"))


def test_a_client_error_is_not_retried(tmp_path, pauses):
    seen = []
    with pytest.raises(httpx.HTTPStatusError):
        fetch_sources([FakeSource([scripted()])], tmp_path, client_answering([404, 200], seen), RETRIEVED)
    assert len(seen) == 1
    assert pauses == []


def test_a_file_that_never_opens_raises_and_leaves_nothing(tmp_path):
    from ozciv.fetch import DownloadInvalid

    seen = []
    with pytest.raises(DownloadInvalid):
        fetch_sources(
            [FakeSource([scripted("book.xlsx")])], tmp_path, client_serving([b"<html>oops</html>"], seen), RETRIEVED
        )
    assert len(seen) == 2
    assert not list(tmp_path.rglob("book.xlsx*"))


@pytest.mark.parametrize(
    ("filename", "body"),
    [("x.json", b"{not json"), ("x.geojson", b""), ("x.csv", b"")],
)
def test_unreadable_json_and_empty_csv_are_rejected(tmp_path, filename, body):
    from ozciv.fetch import DownloadInvalid

    with pytest.raises(DownloadInvalid):
        fetch_sources([FakeSource([scripted(filename)])], tmp_path, client_serving([body]), RETRIEVED)


def test_a_body_shorter_than_its_declared_length_is_rejected(tmp_path):
    from ozciv.fetch import DownloadInvalid

    def handler(request):
        return httpx.Response(200, content=b"a,b\n1,2\n", headers={"content-length": "999"})

    client = httpx.Client(transport=httpx.MockTransport(handler))
    with pytest.raises((DownloadInvalid, httpx.HTTPError)):
        fetch_sources([FakeSource([scripted()])], tmp_path, client, RETRIEVED)
    assert not list(tmp_path.rglob("sa3.csv*"))


def test_a_manual_file_that_does_not_open_is_rejected(tmp_path):
    from ozciv.fetch import DownloadInvalid

    (tmp_path / "fake-abs").mkdir()
    (tmp_path / "fake-abs" / "pack.zip").write_bytes(b"not a zip")
    download = Download(url="https://example.test/pack.zip", filename="pack.zip", manual=True)
    with pytest.raises(DownloadInvalid):
        fetch_sources([FakeSource([download])], tmp_path, client_returning(), RETRIEVED)


# --- session 3.1c, ruling 2: a file found through the data.gov.au API ---

PACKAGE_SHOW = "https://data.gov.au/data/api/3/action/package_show?id=drfa-activation-history-by-lga"
RESOURCE_URL = "https://data.gov.au/data/dataset/x/resource/y/download/drfa_2026_august_11.csv"


def ckan_client(resources, seen=None):
    """Answer package_show with `resources`, and serve the CSV at its own address."""

    def handler(request):
        if seen is not None:
            seen.append(request)
        if "package_show" in str(request.url):
            return httpx.Response(200, json={"success": True, "result": {"resources": resources}})
        return httpx.Response(200, content=PAYLOAD)

    return httpx.Client(transport=httpx.MockTransport(handler))


def ckan_download():
    return Download(url=PACKAGE_SHOW, filename="declarations.csv", ckan_package="drfa-activation-history-by-lga")


def test_a_ckan_package_is_looked_up_and_its_one_csv_saved_under_the_fixed_name(tmp_path):
    seen = []
    resources = [
        {"format": "CSV", "url": RESOURCE_URL},
        {"format": "PDF", "url": "https://data.gov.au/guide.pdf"},
    ]
    manifest = fetch_sources([FakeSource([ckan_download()])], tmp_path, ckan_client(resources, seen), RETRIEVED)

    assert (tmp_path / "fake-abs" / "declarations.csv").read_bytes() == PAYLOAD
    [entry] = manifest.entries
    assert entry.url == RESOURCE_URL
    assert entry.file == "fake-abs/declarations.csv"
    assert [str(r.url) for r in seen] == [PACKAGE_SHOW, RESOURCE_URL]
    assert all(r.headers["user-agent"].startswith("ozciv-pipeline/") for r in seen)


@pytest.mark.parametrize(
    "resources",
    [
        [{"format": "PDF", "url": "https://data.gov.au/a.pdf"}],
        [{"format": "CSV", "url": RESOURCE_URL}, {"format": "csv", "url": RESOURCE_URL + "2"}],
    ],
    ids=["no csv", "two csv"],
)
def test_a_ckan_package_without_exactly_one_csv_is_an_error(tmp_path, resources):
    with pytest.raises(ValueError, match="CSV"):
        fetch_sources([FakeSource([ckan_download()])], tmp_path, ckan_client(resources), RETRIEVED)
    assert not list(tmp_path.rglob("declarations.csv*"))


@pytest.mark.parametrize(
    "url",
    ["http://data.gov.au/x.csv", "https://localhost:5678/x.csv", "https://data.gov.au.example.test/x.csv"],
    ids=["plain http", "another host", "look-alike host"],
)
def test_a_ckan_resource_must_be_https_on_data_gov_au(tmp_path, url):
    with pytest.raises(ValueError, match="data.gov.au"):
        fetch_sources([FakeSource([ckan_download()])], tmp_path, ckan_client([{"format": "CSV", "url": url}]), RETRIEVED)
    assert not list(tmp_path.rglob("declarations.csv*"))
