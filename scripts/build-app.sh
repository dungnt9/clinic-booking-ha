#!/usr/bin/env bash
# Builds the website and the API as dist/appointments-api.tar.gz.
# Runs in Docker, so neither Node.js nor the .NET SDK is needed on the workstation.
set -euo pipefail

cd "$(dirname "${BASH_SOURCE[0]}")/.."
docker build --output dist app
echo "Built dist/appointments-api.tar.gz"
