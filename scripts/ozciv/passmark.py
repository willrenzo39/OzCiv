"""The pass mark, `reports/audit_pass.json` (ticket L4 of docs/PHASES.md).

`ozciv audit` writes it at the end of every run that does not stop on an error: whether the audit
passed, the sha256 of the four tables it worked out and of the files it judged the data from.
`ozciv build` writes no site file unless the mark says passed for the same tables and files.
This module alone writes and parses the file.
"""

from __future__ import annotations

import hashlib
import json
from collections.abc import Mapping
from pathlib import Path

from ozciv import fetch

NAME = "audit_pass.json"
KEYS = (
    "region_table", "hex_hazards", "point_hexes", "terrain",
    "manifest", "raw_files",
    "spot_values", "grid", "badges", "yields", "wonders", "universities", "research_facilities",
)  # fmt: skip
"""The thirteen hashes: `KEYS[:4]` the tables, `KEYS[4:]` the input files, `KEYS[6:]` the seven committed files."""


def _file_sha256(path: Path) -> str:
    with path.open("rb") as f:
        return hashlib.file_digest(f, "sha256").hexdigest()


def input_hashes(raw_dir: Path, files: Mapping[str, Path]) -> dict[str, str]:
    """`manifest`, `raw_files` and one hash for each of `files`. A file that is not there raises `OSError`."""
    manifest_path = raw_dir / fetch.MANIFEST_NAME
    hashes = {"manifest": _file_sha256(manifest_path)}
    entries = fetch.Manifest.load(manifest_path).entries
    lines = "".join(f"{e.file} {_file_sha256(raw_dir / e.file)}\n" for e in entries)
    hashes["raw_files"] = hashlib.sha256(lines.encode("utf-8")).hexdigest()
    hashes.update((key, _file_sha256(path)) for key, path in files.items())
    return hashes


def mark(
    passed: bool, table_text: str, hex_hashes: tuple[str, str], terrain_hash: str, inputs: Mapping[str, str]
) -> dict:
    """The fourteen keys: `passed`, the four table hashes and the nine input hashes of `inputs`."""
    return {
        "passed": passed,
        "region_table": hashlib.sha256(table_text.encode("utf-8")).hexdigest(),
        "hex_hazards": hex_hashes[0],
        "point_hexes": hex_hashes[1],
        "terrain": terrain_hash,
        **{key: inputs[key] for key in KEYS[4:]},
    }


def write(path: Path, mark: Mapping) -> None:
    path.write_text(json.dumps(mark, indent=2, sort_keys=True) + "\n", encoding="utf-8", newline="\n")


def read(path: Path) -> dict | None:
    """The mark, or `None` when the file is missing, unreadable, not JSON or not an object."""
    try:
        found = json.loads(path.read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return None
    return found if isinstance(found, dict) else None


def check(found: dict | None, expected: Mapping) -> list[str]:
    """No message when `found` is a pass for the `expected` hashes; else the first reason it is not."""
    if found is None:
        return ["there is no pass mark (audit_pass.json): run `ozciv audit` and commit its reports first"]
    if found.get("passed") is not True:
        return ["the last `ozciv audit` failed: fix what it reports and run it again"]
    differ = [key for key in KEYS if key not in found or found[key] != expected[key]]
    if differ:
        return [
            f"the pass mark is for other data (differs in: {', '.join(differ)}): "
            "run `ozciv audit` and commit its reports first"
        ]
    return []
