"""The suite cannot reach the network (ticket L2): conftest.py's `no_network` fixture.

Targets that cannot reach a real host: 192.0.2.1 is reserved for documentation, and
example.invalid never resolves. Without the fixture these fail in seconds and download nothing.
"""

import socket

import pytest

from ozciv.fetch import make_client

ADDRESS = ("192.0.2.1", 80)
CONNECT = "a test reached the network: connect ('192.0.2.1', 80)"
CONNECT_EX = "a test reached the network: connect_ex ('192.0.2.1', 80)"
GETADDRINFO = "a test reached the network: getaddrinfo 'example.invalid'"


def _connect():
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as sock:
        sock.settimeout(2)
        sock.connect(ADDRESS)


def test_connect_fails_the_test_and_names_the_address():
    with pytest.raises(pytest.fail.Exception) as raised:
        _connect()
    assert str(raised.value) == CONNECT


def test_connect_ex_fails_the_test_and_names_the_address():
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as sock:
        sock.settimeout(2)
        with pytest.raises(pytest.fail.Exception) as raised:
            sock.connect_ex(ADDRESS)
    assert str(raised.value) == CONNECT_EX


def test_the_pipeline_client_fails_the_test_and_names_the_host():
    with make_client() as client, pytest.raises(pytest.fail.Exception) as raised:
        client.get("https://example.invalid/")
    assert str(raised.value) == GETADDRINFO


def test_except_exception_cannot_hide_it():
    with make_client() as client, pytest.raises(pytest.fail.Exception) as raised:
        try:
            client.get("https://example.invalid/")
        except Exception:
            pass
    assert str(raised.value) == GETADDRINFO


@pytest.fixture(scope="module")
def raised_in_a_module_fixture():
    try:
        _connect()
    except BaseException as error:
        return error
    return None


def test_it_is_in_place_before_module_scoped_fixtures(raised_in_a_module_fixture):
    assert isinstance(raised_in_a_module_fixture, pytest.fail.Exception)
