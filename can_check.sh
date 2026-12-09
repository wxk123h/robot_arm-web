#!/usr/bin/env bash
set -euo pipefail
CAN_PROJECT_ROOT="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
exec python3 "$CAN_PROJECT_ROOT/scripts/can_tools.py" check "$@"
