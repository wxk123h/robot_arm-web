#!/usr/bin/env bash
set -euo pipefail
cd -- "$(dirname -- "${BASH_SOURCE[0]}")"
if ! command -v node >/dev/null; then
  PIPER_NODE_BIN="$(printf '%s\n' "$HOME"/.nvm/versions/node/*/bin | sort -V | tail -1)"
  if [[ -x "$PIPER_NODE_BIN/node" ]]; then export PATH="$PIPER_NODE_BIN:$PATH"; fi
fi
if ! command -v node >/dev/null; then printf '%s\n' '需要 Node >=20。正常运行预构建网页不需要 Node。' >&2; exit 1; fi
cd frontend
if [[ ! -f node_modules/typescript/bin/tsc || ! -f node_modules/vite/bin/vite.js ]]; then
  if [[ "${1:-}" == --offline ]]; then npm ci --offline --ignore-scripts; else npm ci --ignore-scripts; fi
fi
npm run build
