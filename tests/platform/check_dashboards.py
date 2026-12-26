"""Checks that every query of every dashboard returns data from the running Prometheus."""

import json
import pathlib
import sys
import time
import urllib.parse
import urllib.request

PROMETHEUS = "http://192.168.77.12:9090/api/v1/query"
DASHBOARDS = pathlib.Path("roles/monitoring/files/dashboards")
TIMEOUT_SECONDS = 180


def queries():
    for path in sorted(DASHBOARDS.glob("*.json")):
        for panel in json.loads(path.read_text(encoding="utf-8"))["panels"]:
            for target in panel["targets"]:
                yield f"{path.stem}: {panel['title']}", target["expr"]


def has_data(expression):
    url = f"{PROMETHEUS}?{urllib.parse.urlencode({'query': expression})}"
    with urllib.request.urlopen(url, timeout=10) as response:
        return bool(json.load(response)["data"]["result"])


def main():
    waiting = dict(queries())
    total = len(waiting)
    deadline = time.monotonic() + TIMEOUT_SECONDS
    # Rates need a few scrapes before they have a value
    while waiting and time.monotonic() < deadline:
        waiting = {name: expr for name, expr in waiting.items() if not has_data(expr)}
        if waiting:
            time.sleep(5)

    for name, expression in waiting.items():
        print(f"no data: {name}: {expression}", file=sys.stderr)
    print(f"{total - len(waiting)}/{total} dashboard queries return data")
    return 1 if waiting else 0


if __name__ == "__main__":
    sys.exit(main())
