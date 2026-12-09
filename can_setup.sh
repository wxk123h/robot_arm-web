#!/usr/bin/env bash
set -euo pipefail
PIPER_TOOL_ROOT="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
if (($#)) && [[ "$1" != --* ]]; then
  printf '%s\n' '请先用 can_bind.sh 记录设备，再运行 can_setup.sh --robot piper|nero|midi [--apply]。' >&2
  exit 2
fi
exec "$PIPER_TOOL_ROOT/can_up.sh" "$@"
