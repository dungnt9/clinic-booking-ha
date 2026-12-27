#!/usr/bin/env bash
# Starts a PostgreSQL primary, a replica and the API in containers, kills the primary,
# promotes the replica and checks that the API can write again without a config change.
# Needs dist/appointments-api.tar.gz from scripts/build-app.sh.
set -uo pipefail

cd "$(dirname "${BASH_SOURCE[0]}")/.."
repository=$(pwd -W 2>/dev/null || pwd)
export MSYS_NO_PATHCONV=1

network=clinicup-failover
primary=clinicup-failover-db1
replica=clinicup-failover-db2
api=clinicup-failover-api
image=postgres:16-alpine
password=$(openssl rand -hex 12)

cleanup() {
  docker rm --force --volumes "$primary" "$replica" "$api" >/dev/null 2>&1
  docker network rm "$network" >/dev/null 2>&1
}

# Prints the HTTP status of a request made inside the API network
request() {
  docker run --rm --network "$network" curlimages/curl:8.11.1 \
    --silent --output /dev/null --max-time 8 --write-out '%{http_code}' "$@"
}

# Every attempt asks for a different time, because a time can only be booked once
create_appointment() {
  local time appointment
  time=$(date --utc --date="2030-01-01 + $RANDOM minutes" +%FT%H:%M:00Z)
  appointment="{\"patientName\":\"Test\",\"scheduledAt\":\"$time\"}"
  request --header 'Content-Type: application/json' --data "$appointment" \
    "http://$api:8080/api/appointments"
}

# wait_for <expected output> <command...>
wait_for() {
  local expected=$1
  shift
  for _ in $(seq 40); do
    [[ "$("$@" 2>/dev/null)" == "$expected" ]] && return 0
    sleep 1
  done
  echo "FAIL: '$*' never returned $expected" >&2
  docker logs --tail 20 "$api" >&2
  exit 1
}

start_primary() {
  docker run --detach --name "$primary" --network "$network" \
    --env POSTGRES_PASSWORD="$password" --env POSTGRES_DB=clinicup \
    --volume "$repository/app/database/schema.sql:/docker-entrypoint-initdb.d/schema.sql:ro" \
    "$image" >/dev/null
  # TCP is only open once the first-time initialisation has finished
  wait_for "$primary:5432 - accepting connections" \
    docker run --rm --network "$network" "$image" pg_isready --host "$primary"
  docker exec "$primary" sh -c \
    'echo "host replication all all scram-sha-256" >> "$PGDATA/pg_hba.conf"
     psql -qU postgres -c "SELECT pg_reload_conf()"' >/dev/null
}

start_replica() {
  docker run --detach --name "$replica" --network "$network" \
    --env PGPASSWORD="$password" --env PRIMARY="$primary" "$image" sh -c '
      chown postgres "$PGDATA" && chmod 700 "$PGDATA"
      su-exec postgres pg_basebackup -h "$PRIMARY" -U postgres -D "$PGDATA" -R
      exec su-exec postgres postgres' >/dev/null
  wait_for t docker exec "$replica" psql -U postgres -Atc 'SELECT pg_is_in_recovery()'
}

start_api() {
  docker run --detach --name "$api" --network "$network" \
    --env ASPNETCORE_URLS=http://0.0.0.0:8080 \
    --env "DB_CONNECTION=Host=$primary,$replica;Database=clinicup;Username=postgres;Password=$password;Timeout=1;Command Timeout=5;Host Recheck Seconds=10" \
    --volume "$repository/dist/appointments-api.tar.gz:/release.tar.gz:ro" \
    debian:stable-slim sh -c \
    'mkdir /app && tar -xzf /release.tar.gz -C /app && exec /app/AppointmentsApi' >/dev/null
  wait_for 200 request "http://$api:8080/readyz"
}

trap cleanup EXIT
cleanup
docker network create "$network" >/dev/null
start_primary
start_replica
start_api

wait_for 201 create_appointment
echo "Write before the failure: 201"

docker kill "$primary" >/dev/null
wait_for 503 request "http://$api:8080/readyz"
echo "Primary killed, readyz: 503"

started=$SECONDS
docker exec "$replica" psql -U postgres -Atc 'SELECT pg_promote()' >/dev/null
wait_for 201 create_appointment
echo "PASS: writing again $((SECONDS - started)) s after the promotion"
