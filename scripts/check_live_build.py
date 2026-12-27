#!/usr/bin/env python3
"""Compare a live Chord Explorer deployment with an expected git commit."""

from __future__ import annotations

import argparse
import json
import sys
import time
import urllib.error
import urllib.request
from typing import Any
from urllib.parse import urljoin


class BuildCheckError(Exception):
    """Raised when the live build cannot be verified."""


def fetch_json(url: str, timeout: float = 15.0) -> Any:
    request = urllib.request.Request(
        url,
        headers={
            "Accept": "application/json",
            "Cache-Control": "no-cache",
            "User-Agent": "chord-explorer-build-check/1.0",
        },
    )
    try:
        with urllib.request.urlopen(request, timeout=timeout) as response:
            content_type = response.headers.get("Content-Type", "")
            body = response.read()
    except urllib.error.HTTPError as exc:
        raise BuildCheckError(f"{url} returned HTTP {exc.code}") from exc
    except urllib.error.URLError as exc:
        raise BuildCheckError(f"Could not fetch {url}: {exc.reason}") from exc

    if "json" not in content_type.lower():
        preview = body[:80].decode("utf-8", errors="replace").replace("\n", " ")
        raise BuildCheckError(
            f"{url} did not return JSON (Content-Type: {content_type or 'missing'}). "
            f"Body starts with: {preview!r}"
        )

    try:
        return json.loads(body.decode("utf-8"))
    except json.JSONDecodeError as exc:
        raise BuildCheckError(f"{url} returned invalid JSON: {exc}") from exc


def load_build_info(*, url: str | None, file_path: str | None) -> dict[str, Any]:
    if file_path:
        try:
            with open(file_path, encoding="utf-8") as handle:
                data = json.load(handle)
        except OSError as exc:
            raise BuildCheckError(f"Could not read {file_path}: {exc}") from exc
        except json.JSONDecodeError as exc:
            raise BuildCheckError(f"{file_path} is not valid JSON: {exc}") from exc
    elif url:
        version_url = urljoin(url.rstrip("/") + "/", "version.json")
        data = fetch_json(version_url)
    else:
        raise BuildCheckError("Provide --url or --file")

    if not isinstance(data, dict):
        raise BuildCheckError("Build info must be a JSON object")
    return data


def commits_match(actual: str, expected: str) -> bool:
    actual = actual.strip().lower()
    expected = expected.strip().lower()
    if not actual or not expected:
        return False
    return actual == expected or actual.startswith(expected) or expected.startswith(actual)


def verify_build(info: dict[str, Any], expected_commit: str) -> str:
    commit = str(info.get("commit") or "").strip()
    if not commit:
        raise BuildCheckError("Build info is missing a commit field")
    if not commits_match(commit, expected_commit):
        raise BuildCheckError(
            f"Live commit {commit} does not match expected {expected_commit}"
        )
    return commit


def parse_args(argv: list[str] | None = None) -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="Verify that a Chord Explorer build matches an expected git commit."
    )
    source = parser.add_mutually_exclusive_group(required=True)
    source.add_argument("--url", help="Site origin, for example https://chord-explorer.jasonautomates.com")
    source.add_argument("--file", help="Path to a local version.json file")
    parser.add_argument("--expected-commit", required=True, help="Full or short git SHA")
    parser.add_argument("--retries", type=int, default=1, help="Attempts when fetching a live URL")
    parser.add_argument("--retry-delay", type=float, default=5.0, help="Seconds between live retries")
    return parser.parse_args(argv)


def main(argv: list[str] | None = None) -> int:
    args = parse_args(argv)
    attempts = max(1, args.retries)
    last_error: Exception | None = None

    for attempt in range(1, attempts + 1):
        try:
            info = load_build_info(url=args.url, file_path=args.file)
            commit = verify_build(info, args.expected_commit)
            built_at = info.get("builtAt", "unknown")
            print(f"Build matches commit {commit} (builtAt {built_at})")
            return 0
        except BuildCheckError as exc:
            last_error = exc
            if attempt < attempts:
                print(f"Attempt {attempt}/{attempts} failed: {exc}", file=sys.stderr)
                time.sleep(args.retry_delay)

    print(f"Build check failed: {last_error}", file=sys.stderr)
    return 1


if __name__ == "__main__":
    sys.exit(main())
