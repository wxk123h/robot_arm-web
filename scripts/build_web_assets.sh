#!/usr/bin/env bash
# Developer-only regeneration. The default install uses the bundled export.
set -euo pipefail
cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.."
if ! .venv/bin/python -c 'import mujoco; assert mujoco.__version__ == "3.10.0"' 2>/dev/null; then
  echo '重建场景需要 MuJoCo 3.10.0，请先运行 ./install.sh --offline --native。' >&2
  exit 1
fi
.venv/bin/python -m backend.export_web "$@"
.venv/bin/python scripts/check_web_assets.py
