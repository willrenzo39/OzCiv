import pytest

from ozciv import cli

SUBCOMMANDS = ("fetch", "grid", "build", "audit")


def test_help_lists_every_subcommand(capsys):
    with pytest.raises(SystemExit) as exit_info:
        cli.main(["--help"])
    assert exit_info.value.code == 0
    out = capsys.readouterr().out
    for name in SUBCOMMANDS:
        assert name in out


def test_no_subcommand_is_a_usage_error(capsys):
    with pytest.raises(SystemExit) as exit_info:
        cli.main([])
    assert exit_info.value.code == 2


def test_build_calls_export_build_with_its_folders(tmp_path, monkeypatch, capsys):
    calls = []
    monkeypatch.setattr(cli, "run_build", lambda raw_dir, out_dir: calls.append((raw_dir, out_dir)) or [])
    assert cli.main(["build", "--raw-dir", str(tmp_path), "--out", str(tmp_path / "out")]) == 0
    assert calls == [(tmp_path, tmp_path / "out")]
    said = capsys.readouterr().out
    for name in ("hexes", "points", "map", "regions", "national", "badges", "yields"):
        assert f"{name}.v1.json" in said


def test_build_out_defaults_to_public_data(monkeypatch):
    calls = []
    monkeypatch.setattr(cli, "run_build", lambda raw_dir, out_dir: calls.append(out_dir) or [])
    assert cli.main(["build"]) == 0
    assert calls == [cli.REPO_ROOT / "public" / "data"]


def test_build_fails_and_says_why(tmp_path, monkeypatch, capsys):
    monkeypatch.setattr(cli, "run_build", lambda raw_dir, out_dir: ["run `ozciv audit` and commit its reports first"])
    assert cli.main(["build", "--raw-dir", str(tmp_path)]) == 1
    assert "FAILED run `ozciv audit`" in capsys.readouterr().err


def test_fetch_with_unknown_source_id_fails(tmp_path, capsys):
    code = cli.main(["fetch", "no-such-source", "--raw-dir", str(tmp_path)])
    assert code == 1
    assert "no-such-source" in capsys.readouterr().err


def test_fetch_with_no_sources_writes_an_empty_manifest(tmp_path, monkeypatch):
    monkeypatch.setattr(cli, "SOURCES", {})  # the real registry would download everything
    assert cli.main(["fetch", "--raw-dir", str(tmp_path)]) == 0
    assert (tmp_path / "manifest.json").exists()


def test_audit_rewrites_the_doc_and_reports_the_reconciliation(tmp_path, monkeypatch, capsys):
    from ozciv.audit import AuditResult, Reconciliation

    calls = []

    def fake_run(raw_dir, doc_path, rulings_path):
        calls.append((raw_dir, doc_path, rulings_path))
        return AuditResult(Reconciliation(340, 25_422_730, 25_422_788, 18, 31_000, 358), [], ("ab12", "cd34"))

    monkeypatch.setattr(cli, "run_audit", fake_run)
    doc, rulings = tmp_path / "DATA_AUDIT.md", tmp_path / "rulings.csv"
    code = cli.main(["audit", "--raw-dir", str(tmp_path), "--doc", str(doc), "--rulings", str(rulings)])
    assert code == 0
    assert calls == [(tmp_path, doc, rulings)]
    out = capsys.readouterr().out
    assert "340" in out and "-58" in out
    assert "sha256 hex_hazards ab12, point_hexes cd34" in out  # PHASES 3.1e, acceptance 7


def test_audit_fails_when_the_reconciliation_fails(tmp_path, monkeypatch):
    from ozciv.audit import AuditResult, Reconciliation

    failed = AuditResult(Reconciliation(339, 25_000_000, 25_422_788, 18, 0, 358), [])
    monkeypatch.setattr(cli, "run_audit", lambda *a: failed)
    assert cli.main(["audit", "--raw-dir", str(tmp_path)]) == 1


def test_audit_fails_and_lists_each_failed_check(tmp_path, monkeypatch, capsys):
    from ozciv.audit import AuditResult, Reconciliation

    result = AuditResult(Reconciliation(340, 25_422_730, 25_422_788, 18, 31_000, 358), ["spot value x: differs"])
    monkeypatch.setattr(cli, "run_audit", lambda *a: result)
    assert cli.main(["audit", "--raw-dir", str(tmp_path)]) == 1
    assert "spot value x: differs" in capsys.readouterr().err
