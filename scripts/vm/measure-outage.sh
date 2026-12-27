#!/usr/bin/env bash
# Sends a request to the virtual IP every 200 ms, runs a command that breaks something, and reports
# the outage: from the start of the first failed request to the first answer after the last failure.
# The answer counts, not its request: one sent during the outage can wait for seconds and succeed.
# Run in WSL. Example: measure-outage.sh 30 ssh ops@192.168.77.11 sudo systemctl stop haproxy
set -euo pipefail

seconds=${1:?usage: measure-outage.sh <seconds> <command...>}
shift
url=${URL:-https://192.168.77.10/api/appointments}

results=$(mktemp -d)
trap 'rm -rf "$results"' EXIT

# One file per request, named after its start time, holding the status and the time it ended. Requests overlap, so a slow one delays no other.
probe() {
  local started status
  started=$(date +%s%3N)
  status=$(curl --silent --insecure --output /dev/null --max-time 2 --write-out '%{http_code}' "$url" || true)
  echo "$status $(date +%s%3N)" >"$results/$started"
}

probe_for() {
  local end=$((SECONDS + $1))
  while ((SECONDS < end)); do
    probe &
    sleep 0.2
  done
  wait
}

# A baseline first: an outage only counts if the site was healthy before
probe_for 3
if grep --quiet --recursive --invert-match '^200 ' "$results"; then
  echo "STOP: the site was not healthy before the test"
  exit 2
fi

probe_for "$seconds" &
prober=$!
"$@" >/dev/null
wait "$prober"

first_failure='' last_failure='' recovered='' total=0 failed=0 slowest=0
for file in "$results"/*; do
  started=${file##*/}
  read -r status ended <"$file"
  total=$((total + 1))
  if [[ $status == 200 ]]; then
    if [[ -z $recovered ]] || ((ended < recovered)); then recovered=$ended; fi
    if ((ended - started > slowest)); then slowest=$((ended - started)); fi
  else
    failed=$((failed + 1))
    first_failure=${first_failure:-$started}
    last_failure=$started
    recovered=''
  fi
done

if [[ -z $first_failure ]]; then
  echo "outage 0 ms, 0 of $total requests failed, slowest answer $slowest ms"
elif [[ -z $recovered ]] || (($(date +%s%3N) - last_failure < 3000)); then
  echo "FAIL: not recovered after $seconds s, $failed of $total requests failed"
  exit 1
else
  echo "outage $((recovered - first_failure)) ms, $failed of $total requests failed, slowest answer $slowest ms"
fi
