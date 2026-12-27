#!/usr/bin/env python3
"""Unit tests for the live-build checker."""

from __future__ import annotations

import json
import tempfile
import threading
import unittest
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

from check_live_build import (
    BuildCheckError,
    commits_match,
    load_build_info,
    main,
    verify_build,
)


class Handler(BaseHTTPRequestHandler):
    payload = b""
    content_type = "application/json"
    status = 200

    def do_GET(self):  # noqa: N802
        if self.path.split("?", 1)[0] != "/version.json":
            self.send_response(404)
            self.end_headers()
            return
        self.send_response(self.status)
        self.send_header("Content-Type", self.content_type)
        self.end_headers()
        self.wfile.write(self.payload)

    def log_message(self, format, *args):  # noqa: A003
        return


class LiveBuildCheckTests(unittest.TestCase):
    def test_commits_match_full_and_short_shas(self):
        full = "866c5e753b8e2a0cd3090ffc0408644c74fe85d3"
        self.assertTrue(commits_match(full, full))
        self.assertTrue(commits_match(full, "866c5e7"))
        self.assertFalse(commits_match(full, "0e047c1"))

    def test_verify_build_rejects_missing_or_wrong_commit(self):
        with self.assertRaises(BuildCheckError):
            verify_build({}, "abc1234")
        with self.assertRaises(BuildCheckError):
            verify_build({"commit": "aaaaaaa"}, "bbbbbbb")
        self.assertEqual(verify_build({"commit": "abc1234ffff"}, "abc1234"), "abc1234ffff")

    def test_file_check_succeeds_for_matching_commit(self):
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp) / "version.json"
            path.write_text(json.dumps({"commit": "abc1234", "builtAt": "now"}), encoding="utf-8")
            self.assertEqual(
                main(["--file", str(path), "--expected-commit", "abc1234"]),
                0,
            )

    def test_live_html_fallback_is_rejected(self):
        Handler.payload = b"<!doctype html><title>Chord Explorer</title>"
        Handler.content_type = "text/html"
        server = ThreadingHTTPServer(("127.0.0.1", 0), Handler)
        thread = threading.Thread(target=server.serve_forever, daemon=True)
        thread.start()
        try:
            url = f"http://127.0.0.1:{server.server_address[1]}"
            with self.assertRaises(BuildCheckError):
                load_build_info(url=url, file_path=None)
            self.assertEqual(
                main(["--url", url, "--expected-commit", "abc1234", "--retries", "1"]),
                1,
            )
        finally:
            server.shutdown()
            server.server_close()

    def test_live_json_match(self):
        Handler.payload = json.dumps({"commit": "deadbeefcafebabe", "builtAt": "now"}).encode()
        Handler.content_type = "application/json; charset=utf-8"
        server = ThreadingHTTPServer(("127.0.0.1", 0), Handler)
        thread = threading.Thread(target=server.serve_forever, daemon=True)
        thread.start()
        try:
            url = f"http://127.0.0.1:{server.server_address[1]}"
            info = load_build_info(url=url, file_path=None)
            self.assertEqual(verify_build(info, "deadbee"), "deadbeefcafebabe")
            self.assertEqual(
                main(["--url", url, "--expected-commit", "deadbeefcafebabe"]),
                0,
            )
        finally:
            server.shutdown()
            server.server_close()


if __name__ == "__main__":
    unittest.main()
