#!/usr/bin/env bash
set -euo pipefail
cd -- "$(dirname -- "${BASH_SOURCE[0]}")"
if (($#<1)); then printf '%s\n' '用法：./run_python.sh piper_program.py [导出执行器参数]' >&2; exit 2; fi
exec .venv/bin/python "$@"
