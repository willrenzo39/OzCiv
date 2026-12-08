"""Shared fixtures for the pipeline's tests."""

import socket

import pytest


def _refuse(name):
    def refuse(*args, **kwargs):
        # A method gets the socket first, then the address; getaddrinfo gets the host first.
        target = args[1] if name != "getaddrinfo" else args[0]
        pytest.fail(f"a test reached the network: {name} {target!r}", pytrace=False)

    return refuse


@pytest.fixture(autouse=True, scope="session")
def no_network():
    """Fail any test that opens a connection or looks up a host (ticket L2). No way out."""
    with pytest.MonkeyPatch.context() as patch:
        patch.setattr(socket.socket, "connect", _refuse("connect"))
        patch.setattr(socket.socket, "connect_ex", _refuse("connect_ex"))
        patch.setattr(socket, "getaddrinfo", _refuse("getaddrinfo"))
        yield
