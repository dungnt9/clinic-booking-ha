#!/usr/bin/env bash
# Runs the same checks as CI, inside Docker.
#
#   bash scripts/test.sh lint        yamllint and ansible-lint
#   bash scripts/test.sh <role>      Molecule test of one role, for example haproxy
set -euo pipefail

target="${1:?Usage: scripts/test.sh lint|<role>}"
cd "$(dirname "${BASH_SOURCE[0]}")/.."

# Git Bash: use a Windows path for the mount and leave container paths alone
repository=$(pwd -W 2>/dev/null || pwd)
export MSYS_NO_PATHCONV=1

if [[ "$target" == lint ]]; then
  command="yamllint --strict . && ansible-lint"
elif [[ -d "roles/$target/molecule" ]]; then
  command="cd roles/$target && molecule test"
else
  echo "No Molecule test for role: $target" >&2
  exit 2
fi

docker build --quiet --tag clinicup-test --file tests/runner/Dockerfile . >/dev/null

# Works on a copy: Ansible ignores ansible.cfg in a folder that everyone can write to
docker run --rm \
  --env PYTHONWARNINGS=ignore \
  --volume /var/run/docker.sock:/var/run/docker.sock \
  --volume "$repository:/repository:ro" \
  clinicup-test \
  sh -c "cp -r /repository /work && cd /work && chmod -R go-w . && $command"
