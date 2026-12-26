#!/usr/bin/env bash
# Builds a self-contained Linux release of the API as dist/appointments-api.tar.gz.
# Runs the .NET SDK in Docker, so no SDK is needed on the workstation.
set -euo pipefail

cd "$(dirname "${BASH_SOURCE[0]}")/.."
mkdir -p dist

# Stops Git Bash from rewriting container paths; ignored on Linux
export MSYS_NO_PATHCONV=1

tar --exclude=bin --exclude=obj -C app/appointments-api -cf - . \
  | docker run --rm -i mcr.microsoft.com/dotnet/sdk:10.0 bash -c '
      set -euo pipefail
      mkdir /src && tar -xf - -C /src && cd /src
      dotnet publish -c Release -r linux-x64 --self-contained -o /out >&2
      tar -czf - -C /out .
    ' > dist/appointments-api.tar.gz

echo "Built dist/appointments-api.tar.gz"
