"""The pass mark: `reports/audit_pass.json`, written by `ozciv audit`, read by `ozciv build` (ticket L4)."""

import hashlib
import json
from pathlib import Path

import pytest

from ozciv import audit, curated, export, fetch, passmark

REPO = Path(__file__).resolve().parents[2]
COMMITTED_MARK = REPO / "reports" / "audit_pass.json"

TEXT = "code,population\n10102,1.0\n"
TEXT_SHA256 = "4618dd30dcd9dcbe5cb34ed9925eb5ebeb202d1fe929bc4de121e07c22893d8d"
INPUTS = {
    "manifest": "m1",
    "raw_files": "r1",
    "spot_values": "s1",
    "grid": "g1",
    "badges": "b1",
    "yields": "y1",
    "wonders": "w1",
    "universities": "u1",
    "research_facilities": "f1",
}
MESSAGE_1 = "there is no pass mark (audit_pass.json): run `ozciv audit` and commit its reports first"
MESSAGE_2 = "the last `ozciv audit` failed: fix what it reports and run it again"


def message_3(keys: str) -> str:
    return f"the pass mark is for other data (differs in: {keys}): run `ozciv audit` and commit its reports first"


@pytest.fixture
def mark() -> dict:
    return passmark.mark(True, TEXT, ("ab", "cd"), "ef", INPUTS)


def _sha256(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


# --- row 1: KEYS and mark ---


def test_keys_are_the_thirteen_in_order():
    assert passmark.NAME == "audit_pass.json"
    assert passmark.KEYS == (
        "region_table", "hex_hazards", "point_hexes", "terrain",
        "manifest", "raw_files",
        "spot_values", "grid", "badges", "yields", "wonders", "universities", "research_facilities",
    )  # fmt: skip


def test_mark_holds_the_fourteen_keys(mark):
    assert mark == {
        "passed": True,
        "region_table": TEXT_SHA256,
        "hex_hazards": "ab",
        "point_hexes": "cd",
        "terrain": "ef",
        **INPUTS,
    }


def test_mark_leaves_out_an_extra_input():
    assert passmark.mark(True, TEXT, ("ab", "cd"), "ef", {**INPUTS, "extra": "x"}) == passmark.mark(
        True, TEXT, ("ab", "cd"), "ef", INPUTS
    )


def test_mark_without_an_input_hash_raises():
    inputs = {k: v for k, v in INPUTS.items() if k != "grid"}
    with pytest.raises(KeyError):
        passmark.mark(True, TEXT, ("ab", "cd"), "ef", inputs)


# --- row 2: write and read ---


def test_write_then_read_gives_the_mark_back(tmp_path, mark):
    path = tmp_path / "audit_pass.json"
    passmark.write(path, mark)
    assert passmark.read(path) == mark
    data = path.read_bytes()
    assert data.startswith(b'{\n  "badges": "b1",\n  "grid": "g1",\n  "hex_hazards": "ab",')
    assert data.endswith(b'"wonders": "w1",\n  "yields": "y1"\n}\n')


@pytest.mark.parametrize("text", [None, "", "not json", "[1]"])
def test_read_gives_none_for_what_is_not_a_mark(tmp_path, text):
    path = tmp_path / "audit_pass.json"
    if text is not None:
        path.write_text(text, encoding="utf-8")
    assert passmark.read(path) is None


# --- row 3: check ---


def test_check_with_no_mark_gives_message_1(mark):
    assert passmark.check(None, mark) == [MESSAGE_1]


def test_check_with_the_expected_mark_gives_no_message(mark):
    assert passmark.check(dict(mark), mark) == []


@pytest.mark.parametrize("passed", [False, "true", "missing"])
def test_check_with_a_mark_that_is_not_a_pass_gives_message_2(mark, passed):
    found = dict(mark)
    if passed == "missing":
        del found["passed"]
    else:
        found["passed"] = passed
    assert passmark.check(found, mark) == [MESSAGE_2]


@pytest.mark.parametrize("key", ["terrain", "manifest", "research_facilities"])
def test_check_names_the_one_hash_that_differs(mark, key):
    assert passmark.check({**mark, key: "zz"}, mark) == [message_3(key)]


def test_check_names_every_hash_that_differs_in_the_order_of_keys(mark):
    found = {**mark, "raw_files": "zz", "region_table": "zz"}
    del found["point_hexes"]
    assert passmark.check(found, mark) == [message_3("region_table, point_hexes, raw_files")]


def test_check_reads_passed_before_the_hashes(mark):
    assert passmark.check({**mark, "passed": False, "terrain": "zz"}, mark) == [MESSAGE_2]


# --- row 4: build reads the mark ---


class _Recorder:
    def __init__(self):
        self.calls = []

    def __call__(self, *args, **kwargs):
        self.calls.append((args, kwargs))
        return []


@pytest.fixture
def stubbed_build(tmp_path, monkeypatch, mark):
    stand_in = object()
    recorder = _Recorder()
    monkeypatch.setattr(export, "load", lambda raw: stand_in)
    monkeypatch.setattr(export, "expected_mark", lambda inputs, raw_dir: mark)
    monkeypatch.setattr(export, "build_from", recorder)
    raw, out, pass_mark = tmp_path / "raw", tmp_path / "out", tmp_path / "audit_pass.json"
    return stand_in, recorder, raw, out, pass_mark


def test_build_with_a_passing_mark_calls_build_from(stubbed_build, mark):
    stand_in, recorder, raw, out, pass_mark = stubbed_build
    passmark.write(pass_mark, mark)
    assert export.build(raw, out, pass_mark) == []
    assert recorder.calls == [((stand_in, out), {"manifest_path": raw / "manifest.json"})]


def test_build_with_a_failed_mark_writes_nothing(stubbed_build, mark):
    _, recorder, raw, out, pass_mark = stubbed_build
    passmark.write(pass_mark, {**mark, "passed": False})
    assert export.build(raw, out, pass_mark) == [MESSAGE_2]
    assert recorder.calls == []
    assert not out.exists()


def test_build_with_no_mark_writes_nothing(stubbed_build):
    _, recorder, raw, out, pass_mark = stubbed_build
    assert export.build(raw, out, pass_mark) == [MESSAGE_1]
    assert recorder.calls == []


def test_build_with_a_mark_for_other_raw_files_writes_nothing(stubbed_build, mark):
    _, recorder, raw, out, pass_mark = stubbed_build
    passmark.write(pass_mark, {**mark, "raw_files": "zz"})
    assert export.build(raw, out, pass_mark) == [message_3("raw_files")]
    assert recorder.calls == []


def test_build_reports_a_file_the_expected_mark_cannot_read(stubbed_build, monkeypatch, mark):
    _, recorder, raw, out, pass_mark = stubbed_build
    passmark.write(pass_mark, mark)

    def gone(inputs, raw_dir):
        raise FileNotFoundError("gone")

    monkeypatch.setattr(export, "expected_mark", gone)
    assert export.build(raw, out, pass_mark) == ["reading the raw files failed: gone"]
    assert recorder.calls == []


# --- row 5: the audit removes the mark first ---


def test_an_audit_that_stops_on_an_error_leaves_no_mark(tmp_path):
    raw = tmp_path / "raw"
    raw.mkdir()
    reports_dir = tmp_path / "reports"
    reports_dir.mkdir()
    old = reports_dir / "audit_pass.json"
    old.write_text("{}\n", encoding="utf-8")
    with pytest.raises(Exception):
        audit.run(raw, tmp_path / "DATA_AUDIT.md", tmp_path / "source_rulings.csv", reports_dir=reports_dir)
    assert not old.exists()


# --- row 6: CI holds the committed mark (ruling 6) ---


def test_committed_mark_is_a_pass_with_the_fourteen_keys():
    found = passmark.read(COMMITTED_MARK)
    assert found is not None
    assert set(found) == {"passed", *passmark.KEYS}
    assert found["passed"] is True


def test_committed_mark_names_the_committed_region_table():
    found = passmark.read(COMMITTED_MARK)
    assert found is not None
    assert found["region_table"] == _sha256(REPO / "reports" / "region_metrics.csv")


def test_committed_mark_hashes_stand_in_the_data_audit():
    found = passmark.read(COMMITTED_MARK)
    assert found is not None
    doc = (REPO / "docs" / "DATA_AUDIT.md").read_text(encoding="utf-8")
    for key in ("hex_hazards", "point_hexes", "terrain"):
        assert f"`{found[key]}`" in doc, key


def test_committed_mark_names_the_committed_manifest_and_its_files():
    found = passmark.read(COMMITTED_MARK)
    assert found is not None
    manifest_path = REPO / "data" / "raw" / "manifest.json"
    assert found["manifest"] == _sha256(manifest_path)
    entries = json.loads(manifest_path.read_text(encoding="utf-8"))["entries"]
    lines = "".join(f"{e['file']} {e['sha256']}\n" for e in entries)
    assert found["raw_files"] == hashlib.sha256(lines.encode("utf-8")).hexdigest()


def test_committed_mark_names_the_seven_committed_files():
    found = passmark.read(COMMITTED_MARK)
    assert found is not None
    for key, path in audit.input_files().items():
        assert found[key] == _sha256(path), key


# --- row 9: input_hashes on the worked example ---


def _entry(file: str) -> fetch.ManifestEntry:
    return fetch.ManifestEntry(
        source_id="s",
        file=file,
        url="https://example.org/",
        bytes=4,
        sha256="0" * 64,
        licence="l",
        publisher="p",
        reference_period="2021",
        retrieved="2026-12-10",
        method="script",
    )


@pytest.fixture
def raw(tmp_path) -> Path:
    raw = tmp_path / "raw"
    (raw / "a").mkdir(parents=True)
    (raw / "b").mkdir()
    (raw / "a" / "x.csv").write_bytes(b"one\n")
    (raw / "b" / "y.zip").write_bytes(b"two\n")
    fetch.Manifest((_entry("a/x.csv"), _entry("b/y.zip"))).write(raw / "manifest.json")
    return raw


def test_input_hashes_on_the_worked_example(raw):
    hashes = passmark.input_hashes(raw, {"spot_values": raw / "a" / "x.csv"})
    assert hashes == {
        "manifest": _sha256(raw / "manifest.json"),
        "raw_files": "a2db14c33df9c845fc5c71c34fa87ee702d1443ef6a837832410ced6787bb27a",
        "spot_values": "2c8b08da5ce60398e1f19af0e5dccc744df274b826abe585eaba68c525434806",
    }


def test_input_hashes_reads_each_files_bytes_not_the_manifests_record(raw):
    before = passmark.input_hashes(raw, {})
    (raw / "b" / "y.zip").write_bytes(b"two!\n")
    after = passmark.input_hashes(raw, {})
    assert after["raw_files"] == "f1618cd02b59fce644982fc213006c9931675ee4045996922ecbf016aef5fbba"
    assert after["manifest"] == before["manifest"]


def test_input_hashes_raises_for_a_missing_file(raw):
    (raw / "a" / "x.csv").unlink()
    with pytest.raises(OSError):
        passmark.input_hashes(raw, {})


def test_input_hashes_raises_for_a_missing_manifest(tmp_path):
    with pytest.raises(OSError):
        passmark.input_hashes(tmp_path, {})


# --- row 10: audit.input_files ---


def test_input_files_names_the_seven_committed_files():
    files = audit.input_files()
    assert tuple(files) == passmark.KEYS[6:]
    for key, path in files.items():
        assert path.is_file(), key
    assert files["wonders"] == curated.CURATED_DIR / "wonders.csv"


def test_input_files_uses_its_four_arguments(tmp_path):
    p, q, r, s = (tmp_path / n for n in "pqrs")
    files = audit.input_files(p, q, r, s)
    assert (files["spot_values"], files["grid"], files["badges"], files["yields"]) == (p, q, r, s)
    for name in ("wonders", "universities", "research_facilities"):
        assert files[name] == curated.CURATED_DIR / f"{name}.csv"


# --- row 11: export.expected_mark ---


class _Inputs:
    table_text = TEXT
    hazards = object()
    placed = object()
    terrain = object()


def test_expected_mark_is_the_mark_a_passing_audit_writes(tmp_path, monkeypatch, mark):
    calls = []

    def input_hashes(raw_dir, files):
        calls.append((raw_dir, files))
        return INPUTS

    monkeypatch.setattr(audit, "hex_hashes", lambda hz, placed: ("ab", "cd"))
    monkeypatch.setattr(audit, "terrain_hash", lambda frame: "ef")
    monkeypatch.setattr(passmark, "input_hashes", input_hashes)
    raw = tmp_path / "raw"
    assert export.expected_mark(_Inputs(), raw) == mark
    assert calls == [(raw, audit.input_files())]
