#!/usr/bin/env bash
# Runs a command and, when it fails, shows the important lines on the GitHub summary page.
set -uo pipefail

log=$(mktemp)
"$@" 2>&1 | tee "$log"
result=${PIPESTATUS[0]}

if ((result != 0)); then
  summary=$({ grep -E 'fatal:|FAIL|\[ERROR\]|^Origin|no data:|^changed:' "$log"; tail -n 8 "$log"; } | cut -c1-600 | tail -n 25)
  # GitHub needs line breaks encoded in annotations
  summary=${summary//'%'/'%25'}
  summary=${summary//$'\r'/}
  echo "::error::${summary//$'\n'/'%0A'}"
fi
exit "$result"
