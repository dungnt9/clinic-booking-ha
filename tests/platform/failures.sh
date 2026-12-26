#!/usr/bin/env bash
# Kills servers one by one and measures how long the site needs to recover.
# These are container numbers. They show that failover works, not how fast the VMs are.
set -euo pipefail

site=https://192.168.77.10
minute=0

status() {
  curl --silent --cacert /tmp/tls.crt --output /dev/null --max-time 2 --write-out '%{http_code}' "$@" || true
}

# Books the time given by $minute. The caller moves it on after every attempt, because a time
# can only be booked once and a change made inside $(book) would be lost.
book() {
  status --header 'Content-Type: application/json' \
    --data "{\"patientName\":\"Test\",\"scheduledAt\":\"2031-01-01T$(printf '%02d:%02d' $((minute / 60)) $((minute % 60))):00Z\"}" \
    "$site/api/appointments"
}

# measure <limit in seconds> <what happened>: time until five writes in a row succeed
measure() {
  local limit=$1 event=$2 started first_success='' streak=0
  started=$(date +%s%N)
  while ((streak < 5)); do
    minute=$((minute + 1))
    if [[ $(book) == 201 ]]; then
      first_success=${first_success:-$(date +%s%N)}
      streak=$((streak + 1))
    else
      first_success=''
      streak=0
    fi
    if (($(date +%s%N) - started > 120 * 1000000000)); then
      echo "FAIL: $event: not writable again after 120 s"
      exit 1
    fi
    sleep 0.2
  done
  local milliseconds=$(((first_success - started) / 1000000))
  echo "$event: writable again after $milliseconds ms (limit $limit s)"
  if ((milliseconds > limit * 1000)); then
    echo "FAIL: $event took longer than $limit s"
    exit 1
  fi
}

# Proves that the test itself works before anything is broken
measure 5 "Everything running"

docker kill clinicup-lb1 >/dev/null
measure 5 "Load balancer lb1 killed"

docker kill clinicup-app1 >/dev/null
measure 10 "Application server app1 killed"

docker kill clinicup-db1 >/dev/null
docker exec clinicup-db2 runuser -u postgres -- psql -Atc 'SELECT pg_promote()' >/dev/null
measure 60 "Primary db1 killed and db2 promoted"
echo "PASS: the site survived all three failures"
