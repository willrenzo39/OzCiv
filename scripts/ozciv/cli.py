"""`ozciv` command line: fetch, grid, build, audit (PLAN §4.1)."""

from __future__ import annotations

import argparse
import sys
from collections.abc import Sequence
from datetime import date
from pathlib import Path

from ozciv.audit import run as run_audit
from ozciv.fetch import fetch_sources, make_client
from ozciv.sources import SOURCES

REPO_ROOT = Path(__file__).resolve().parents[2]
DEFAULT_RAW_DIR = REPO_ROOT / "data" / "raw"
DEFAULT_AUDIT_DOC = REPO_ROOT / "docs" / "DATA_AUDIT.md"
DEFAULT_RULINGS = REPO_ROOT / "data" / "curated" / "source_rulings.csv"

# Subcommands that exist as names only until their session builds them.
PENDING = {
    "grid": ("build the hex grid into data/frozen/grid.v1.json", "2.1"),
    "build": ("join, score and export public/data/", "3.3"),
}


def main(argv: Sequence[str] | None = None) -> int:
    parser = _parser()
    args = parser.parse_args(argv)
    return args.run(args)


def _parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(prog="ozciv", description="OzCiv data pipeline.")
    sub = parser.add_subparsers(dest="command", required=True, metavar="command")

    fetch = sub.add_parser("fetch", help="download sources, checksum them, update the manifest")
    fetch.add_argument("source_ids", nargs="*", metavar="source", help="source ids (default: all)")
    fetch.add_argument("--raw-dir", type=Path, default=DEFAULT_RAW_DIR, help=argparse.SUPPRESS)
    fetch.set_defaults(run=_fetch)

    audit = sub.add_parser("audit", help="write the generated section of docs/DATA_AUDIT.md")
    audit.add_argument("--raw-dir", type=Path, default=DEFAULT_RAW_DIR, help=argparse.SUPPRESS)
    audit.add_argument("--doc", type=Path, default=DEFAULT_AUDIT_DOC, help=argparse.SUPPRESS)
    audit.add_argument("--rulings", type=Path, default=DEFAULT_RULINGS, help=argparse.SUPPRESS)
    audit.set_defaults(run=_audit)

    for name, (summary, session) in PENDING.items():
        cmd = sub.add_parser(name, help=summary)
        cmd.set_defaults(run=_pending(name, session))
    return parser


def _fetch(args: argparse.Namespace) -> int:
    unknown = [s for s in args.source_ids if s not in SOURCES]
    if unknown:
        known = ", ".join(sorted(SOURCES)) or "none registered yet"
        print(f"unknown source: {', '.join(unknown)} (known: {known})", file=sys.stderr)
        return 1
    ids = args.source_ids or sorted(SOURCES)
    with make_client() as client:
        manifest = fetch_sources([SOURCES[i]() for i in ids], args.raw_dir, client, date.today())
    print(f"manifest: {len(manifest.entries)} entries in {args.raw_dir / 'manifest.json'}")
    return 0


def _audit(args: argparse.Namespace) -> int:
    recon = run_audit(args.raw_dir, args.doc, args.rulings)
    print(f"audit: wrote {args.doc}")
    print(f"  SA3s with geometry: {recon.with_geometry}")
    print(
        f"  Census persons over {recon.codes_in_pack} codes: {recon.census_total:,} vs published "
        f"{recon.published:,} ({recon.difference:+,}, {recon.difference_pct:+.4f}%)"
    )
    print(f"  non-spatial: {recon.non_spatial_codes} codes, {recon.non_spatial_people:,} people")
    if not recon.passed:
        print("audit: reconciliation FAILED (needs 340 SA3s and the population within 0.05%)", file=sys.stderr)
        return 1
    return 0


def _pending(name: str, session: str):
    def run(_: argparse.Namespace) -> int:
        print(f"ozciv {name}: not implemented yet (arrives in session {session})", file=sys.stderr)
        return 1

    return run


if __name__ == "__main__":
    raise SystemExit(main())
