#!/usr/bin/env bash
# Powers off the primary while appointments are being booked, promotes the replica as in
# docs/runbooks/promote-replica.md, and reports RTO, RPO and the time to the first alert.
# RTO counts to the first booking after the last failure, and bookings go on for a minute after the
# promotion: a dead database can still break a site that seemed to recover.
# It leaves the primary off and the inventory unchanged: continue with step 5 of the runbook.
# Run in WSL. Usage: measure-database-failover.sh <primary> <replica>, for example db1 db2
set -euo pipefail

primary=${1:?usage: measure-database-failover.sh <primary> <replica>}
replica=${2:?usage: measure-database-failover.sh <primary> <replica>}
site=https://192.168.77.10
alertmanager=http://192.168.77.12:9093
vmrun="/mnt/c/Program Files/VMware/VMware Workstation/vmrun.exe"
# Windows path of the folder that holds the VMs
vms=${CLINICUP_VMS:-D:\\VMs\\clinicup}
label="Drill $(date +%s)"

work=$(mktemp -d)
trap 'touch "$work/stop"; wait; rm -rf "$work"' EXIT

now() { date +%s%3N; }
psql_on() {
  ansible "$1" --become --become-user postgres -m ansible.builtin.command -a "psql -At clinicup -c \"$2\"" |
    grep --invert-match '|'
}

# Books one new time after another. Each second of the clock owns 100 times, so runs never share one.
# Every attempt is logged: end time, time slot, status.
writer() {
  local slot=$(($(date -d '2040-01-01T00:00:00Z' +%s) + ($(date +%s) % 10000000) * 6000)) status when
  while [[ ! -e $work/stop ]]; do
    slot=$((slot + 60))
    when=$(date -u -d "@$slot" +%Y-%m-%dT%H:%M:%SZ)
    status=$(curl --silent --insecure --output /dev/null --max-time 2 --write-out '%{http_code}' \
      --header 'Content-Type: application/json' \
      --data "{\"patientName\":\"$label\",\"scheduledAt\":\"$when\"}" "$site/api/appointments" || true)
    echo "$(now) $slot $status" >>"$work/attempts"
    sleep 0.05
  done
}

watch_alerts() {
  while [[ ! -e $work/alert ]] && ((SECONDS < 240)); do
    if curl --silent --max-time 2 "$alertmanager/api/v2/alerts" | grep --quiet "\"instance\":\"$primary\""; then
      now >"$work/alert"
    fi
    sleep 1
  done
}

writer &
sleep 5
if [[ ! -s $work/attempts ]] || grep --quiet --invert-match ' 201$' "$work/attempts"; then
  echo "STOP: bookings fail before the test"
  exit 2
fi

started=$(now)
"$vmrun" -T ws stop "$vms\\$primary\\$primary.vmx" hard
powered_off=$(now)
watch_alerts &
watcher=$!

"$vmrun" list | grep --quiet "$primary.vmx" && { echo "STOP: $primary is still on"; exit 2; }
psql_on "$replica" 'SELECT pg_promote()' >/dev/null
[[ $(psql_on "$replica" 'SELECT pg_is_in_recovery()') == f ]] || { echo "FAIL: $replica is still a replica"; exit 1; }

sleep 60
touch "$work/stop"
grep ' 201$' "$work/attempts" >"$work/accepted"

last_failure=$(grep --invert-match ' 201$' "$work/attempts" | tail -1 | cut -d' ' -f1)
recovered=$(awk -v t="${last_failure:-$powered_off}" '$1 > t {print $1; exit}' "$work/accepted")
if [[ -z $recovered ]] || (($(now) - recovered < 20000)); then
  echo "FAIL: bookings still fail a minute after the promotion"
  exit 1
fi

psql_on "$replica" "SELECT extract(epoch FROM scheduled_at)::bigint FROM appointments WHERE patient_name = '$label'" |
  sort >"$work/stored"
awk -v t="$powered_off" '$1 <= t' "$work/accepted" >"$work/before"
awk 'NR == FNR {stored[$1]; next} !($2 in stored)' "$work/stored" "$work/accepted" >"$work/lost"
last_accepted=$(tail -1 "$work/before" | cut -d' ' -f1)
last_kept=$(awk 'NR == FNR {stored[$1]; next} $2 in stored {last = $1} END {print last}' "$work/stored" "$work/before")

echo "RTO: $((recovered - started)) ms from power-off to the first booking after the last failure"
echo "Failed attempts: $(grep --count --invert-match ' 201$' "$work/attempts") of $(wc -l <"$work/attempts")"
echo "RPO: $((last_accepted - last_kept)) ms, $(wc -l <"$work/lost") of $(wc -l <"$work/before") accepted bookings lost"
wait "$watcher"
if [[ -e $work/alert ]]; then
  echo "Alert: $(($(<"$work/alert") - started)) ms after power-off"
else
  echo "Alert: none within the time limit"
fi
