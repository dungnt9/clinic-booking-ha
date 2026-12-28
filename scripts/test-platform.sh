#!/usr/bin/env bash
# Runs playbooks/site.yml against six containers that use the addresses of the lab, checks
# that a second run changes nothing, then kills servers. Needs about 4 GB of free memory
# and dist/appointments-api.tar.gz from scripts/build-app.sh.
set -euo pipefail

cd "$(dirname "${BASH_SOURCE[0]}")/.."
repository=$(pwd -W 2>/dev/null || pwd)
export MSYS_NO_PATHCONV=1

network=clinicup-lab
# name:last part of the address
servers=(lb1:11 lb2:12 app1:21 app2:22 db1:31 db2:32)

cleanup() {
  local server
  for server in "${servers[@]}"; do
    docker rm --force --volumes "clinicup-${server%:*}" >/dev/null 2>&1 || true
  done
  docker rm --force --volumes clinicup-control >/dev/null 2>&1 || true
  docker network rm "$network" >/dev/null 2>&1 || true
}

start_servers() {
  docker network create --subnet 192.168.77.0/24 "$network" >/dev/null
  local server name
  for server in "${servers[@]}"; do
    name=${server%:*}
    docker run --detach --name "clinicup-$name" --hostname "$name" \
      --network "$network" --ip "192.168.77.${server#*:}" \
      --privileged --cgroupns host --volume /sys/fs/cgroup:/sys/fs/cgroup:rw \
      geerlingguy/docker-ubuntu2404-ansible:latest /lib/systemd/systemd >/dev/null
  done
}

start_control_node() {
  docker build --quiet --tag clinicup-test --file tests/runner/Dockerfile . >/dev/null
  docker run --detach --name clinicup-control --network "$network" --ip 192.168.77.100 \
    --env PYTHONWARNINGS=ignore --env ANSIBLE_FORCE_COLOR=0 \
    --volume /var/run/docker.sock:/var/run/docker.sock \
    --volume "$repository:/repository:ro" \
    clinicup-test sleep infinity >/dev/null
  # The copy gets the test settings in place of the real vault file. They are inventory
  # variables, not --extra-vars, which would also redirect tasks meant for localhost.
  docker exec clinicup-control sh -c 'cp -r /repository /work && chmod -R go-w /work \
    && cd /work/inventories/lab/group_vars/all && rm vault.yml \
    && cp /work/tests/platform/vars.yml zz_platform_test.yml'
}

# A throwaway certificate for the virtual IP, passed to the playbook like the real one
create_certificate() {
  control sh -c 'openssl req -x509 -newkey rsa:2048 -nodes -days 1 -subj "/CN=clinicup-test" \
      -addext "subjectAltName=IP:192.168.77.10" -keyout /tmp/tls.key -out /tmp/tls.crt 2>/dev/null
    python -c "import json; pem = open(\"/tmp/tls.crt\").read() + open(\"/tmp/tls.key\").read()
json.dump({\"vault_haproxy_tls_certificate\": pem}, open(\"inventories/lab/group_vars/all/zz_platform_tls.json\", \"w\"))"'
}

control() {
  docker exec --workdir /work clinicup-control "$@"
}

playbook() {
  control ansible-playbook "$@"
}

trap cleanup EXIT
cleanup
start_servers
start_control_node

create_certificate
playbook tests/platform/prepare.yml
playbook playbooks/site.yml

echo "Second run: nothing may change"
second_run=$(playbook playbooks/site.yml) || { echo "$second_run"; exit 1; }
if grep -E 'changed=[1-9]' <<<"$second_run"; then
  grep -B 3 '^changed:' <<<"$second_run"
  echo "FAIL: the second run changed something"
  exit 1
fi

playbook tests/platform/verify.yml
# One after the other: the metric is only right once the backup has finished
docker exec clinicup-lb2 systemctl start pgbackrest-backup@full.service
docker exec clinicup-lb2 systemctl start clinicup-backup-metrics.service
docker exec clinicup-app2 systemctl start pgbackrest-backup@full.service
control python tests/platform/check_dashboards.py
control bash tests/platform/deploy.sh
control bash tests/platform/failures.sh
