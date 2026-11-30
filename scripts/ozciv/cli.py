"""`ozciv` command line: fetch, grid, build, audit (PLAN §4.1)."""

from __future__ import annotations

import argparse
import sys
from collections.abc import Sequence
from datetime import date
from pathlib import Path

from ozciv.audit import run as run_audit
from ozciv.export import SITE_FILES
from ozciv.export import build as run_build
from ozciv.fetch import fetch_sources, make_client
from ozciv.sources import SOURCES

REPO_ROOT = Path(__file__).resolve().parents[2]
DEFAULT_RAW_DIR = REPO_ROOT / "data" / "raw"
DEFAULT_AUDIT_DOC = REPO_ROOT / "docs" / "DATA_AUDIT.md"
DEFAULT_RULINGS = REPO_ROOT / "data" / "curated" / "source_rulings.csv"
DEFAULT_GRID_REPORTS = REPO_ROOT / "reports" / "grid"
DEFAULT_SITE_DATA = REPO_ROOT / "public" / "data"

# Subcommands that exist as names only until their session builds them.
PENDING: dict[str, tuple[str, str]] = {}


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

    build = sub.add_parser("build", help="write the site files in public/data/")
    build.add_argument("--raw-dir", type=Path, default=DEFAULT_RAW_DIR, help=argparse.SUPPRESS)
    build.add_argument("--out", type=Path, default=DEFAULT_SITE_DATA, help="folder for the site files (default: public/data)")
    build.set_defaults(run=_build)

    grid = sub.add_parser("grid", help="build candidate hex grids and their reports under reports/grid/")
    which = grid.add_mutually_exclusive_group(required=True)
    which.add_argument("--width", type=int, metavar="KM", help="build one candidate at this hex width in km")
    which.add_argument("--sweep", action="store_true", help="build every candidate width (28, 32, 40, 48 km)")
    grid.add_argument("--raw-dir", type=Path, default=DEFAULT_RAW_DIR, help=argparse.SUPPRESS)
    grid.add_argument("--out", type=Path, default=DEFAULT_GRID_REPORTS, help=argparse.SUPPRESS)
    grid.add_argument("--no-pictures", action="store_true", help=argparse.SUPPRESS)
    grid.set_defaults(run=_grid)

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
    result = run_audit(args.raw_dir, args.doc, args.rulings)
    recon = result.recon
    print(f"audit: wrote {args.doc}")
    print(f"  SA3s with geometry: {recon.with_geometry}")
    print(
        f"  Census persons over {recon.codes_in_pack} codes: {recon.census_total:,} vs published "
        f"{recon.published:,} ({recon.difference:+,}, {recon.difference_pct:+.4f}%)"
    )
    print(f"  non-spatial: {recon.non_spatial_codes} codes, {recon.non_spatial_people:,} people")
    print(f"  sha256 hex_hazards {result.hex_hashes[0]}, point_hexes {result.hex_hashes[1]}")
    print(f"  sha256 terrain {result.terrain_hash}")
    for line in result.terrain_lines:
        print(f"  {line}")
    if not recon.passed:
        print("audit: reconciliation FAILED (needs 340 SA3s and the population within 0.05%)", file=sys.stderr)
    for failure in result.failures:
        print(f"audit: FAILED {failure}", file=sys.stderr)
    if not result.passed:
        return 1
    print(
        "  spot values, income cross-check, bridge totals, the hazard and facility checks, the report checks "
        "the hex checks and the terrain checks: pass"
    )
    return 0


def _build(args: argparse.Namespace) -> int:
    from pyproj.network import set_network_enabled

    set_network_enabled(False)  # the build makes no network calls
    failures = run_build(args.raw_dir, args.out)
    for failure in failures:
        print(f"build: FAILED {failure}", file=sys.stderr)
    if failures:
        print("build: no file written", file=sys.stderr)
        return 1
    print(f"build: wrote {', '.join(SITE_FILES)} in {args.out}")
    return 0


def _grid(args: argparse.Namespace) -> int:
    from ozciv.grid import build, landmask

    if args.width is not None and args.width <= 0:
        print("ozciv grid: --width must be a positive number of km", file=sys.stderr)
        return 2
    frozen = (REPO_ROOT / "data" / "frozen").resolve()
    if args.out.resolve() == frozen or frozen in args.out.resolve().parents:
        print("ozciv grid: candidates never go under data/frozen/ (freezing is session 2.2)", file=sys.stderr)
        return 2
    from pyproj.network import set_network_enabled

    set_network_enabled(False)  # never download transformation grids (PHASES 2.1, ruling 1)
    widths = build.CANDIDATE_WIDTHS_KM if args.sweep else (args.width,)
    data = load_grid_inputs(args.raw_dir)
    overrides = landmask.load_overrides(landmask.OVERRIDES_PATH)
    return build.run(data, args.out, widths, overrides, pictures=not args.no_pictures)


def load_grid_inputs(raw_dir: Path):
    from ozciv.grid import inputs

    return inputs.load(raw_dir)


def _pending(name: str, session: str):
    def run(_: argparse.Namespace) -> int:
        print(f"ozciv {name}: not implemented yet (arrives in session {session})", file=sys.stderr)
        return 1

    return run


if __name__ == "__main__":
    raise SystemExit(main())
