#!/usr/bin/env bash
# Deploys a good release, a broken one and then the good one again, with requests all the time.
# None of it may cost a request, and the broken release must stop at the first server.
set -euo pipefail

site=https://192.168.77.10/api/appointments
work=$(mktemp -d)
trap 'touch "$work/stop"; wait; rm -rf "$work"' EXIT

traffic() {
  while [[ ! -e $work/stop ]]; do
    curl --silent --cacert /tmp/tls.crt --output /dev/null --max-time 5 --write-out '%{http_code}\n' "$site" || true
    sleep 0.05
  done >"$work/answers"
}

deploy() {
  ansible-playbook playbooks/app.yml "$@" >"$work/log" 2>&1
}

release_on() {
  docker exec "clinicup-$1" readlink /opt/appointments-api/current
}

# The same application with one more file is a new release for the role
mkdir "$work/release"
tar --extract --gzip --file dist/appointments-api.tar.gz --directory "$work/release"
date >"$work/release/build.txt"
tar --create --gzip --file "$work/good.tar.gz" --directory "$work/release" .
printf '#!/bin/sh\nexit 1\n' >"$work/release/AppointmentsApi"
tar --create --gzip --file "$work/broken.tar.gz" --directory "$work/release" .

before=$(release_on app1)
traffic &

deploy --extra-vars "app_archive=$work/good.tar.gz" || { cat "$work/log"; echo "FAIL: the good release"; exit 1; }
good=$(release_on app1)
[[ $good != "$before" && $good == "$(release_on app2)" ]] || { echo "FAIL: the good release is not on both servers"; exit 1; }

if deploy --extra-vars "app_archive=$work/broken.tar.gz"; then
  echo "FAIL: the playbook accepted a broken release"
  exit 1
fi
[[ $(release_on app2) == "$good" ]] || { echo "FAIL: the broken release reached app2"; exit 1; }

deploy --extra-vars "app_release=${good##*/}" || { cat "$work/log"; echo "FAIL: the rollback"; exit 1; }
[[ $(release_on app1) == "$good" ]] || { echo "FAIL: app1 did not go back"; exit 1; }

touch "$work/stop"
wait
failed=$(grep --count --invert-match '^200$' "$work/answers" || true)
echo "Deployments: $failed of $(wc -l <"$work/answers") requests failed"
[[ $failed == 0 ]] || { sort "$work/answers" | uniq --count; echo "FAIL: a deployment cost requests"; exit 1; }
echo "PASS: a good release, a broken one and a rollback without a failed request"
