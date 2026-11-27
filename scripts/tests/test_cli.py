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


@pytest.mark.parametrize("name", ["grid", "build", "audit"])
def test_unbuilt_subcommands_say_so_and_fail(name, capsys):
    assert cli.main([name]) == 1
    assert "not implemented" in capsys.readouterr().err


def test_fetch_with_unknown_source_id_fails(tmp_path, capsys):
    code = cli.main(["fetch", "no-such-source", "--raw-dir", str(tmp_path)])
    assert code == 1
    assert "no-such-source" in capsys.readouterr().err


def test_fetch_with_no_sources_writes_an_empty_manifest(tmp_path):
    assert cli.main(["fetch", "--raw-dir", str(tmp_path)]) == 0
    assert (tmp_path / "manifest.json").exists()
