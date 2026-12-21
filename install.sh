#!/usr/bin/env bash
set -euo pipefail
PIPER_ROOT="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
cd "$PIPER_ROOT"
PIPER_OFFLINE=0 PIPER_DEV=0 PIPER_BUILD=0 PIPER_NATIVE=0
while (($#)); do
  case "$1" in --native) PIPER_NATIVE=1;; --offline) PIPER_OFFLINE=1;; --dev) PIPER_DEV=1;; --build) PIPER_BUILD=1;; --help|-h) printf '%s\n' '用法: ./install.sh [--native] [--offline] [--dev] [--build]' '--native 加装原生 MuJoCo；默认附带 Blockly、浏览器 MuJoCo 和 SCOUT MINI 园区，安装项目 venv；运行使用附带 dist，不需要 Node。--offline 禁止联网；--dev 安装测试/文档工具；--build 重新构建前端。'; exit 0;; *) printf '未知选项：%s\n' "$1" >&2; exit 2;; esac
  shift
done
python3 -c 'import sys; assert (3,10)<=sys.version_info[:2]<=(3,12), "已验证安装目标为 Python 3.10/3.12，其他版本请先检查锁文件"'
if [[ ! -x .venv/bin/python ]]; then
  if ! python3 -m venv .venv; then
    if ((PIPER_OFFLINE)); then printf '%s\n' '缺少 python3-venv。离线模式不会安装系统包。请先从系统软件源安装。' >&2; exit 1; fi
    printf '%s\n' '创建 venv 失败；接下来通过 Ubuntu 软件源安装 python3-venv（需要 sudo）。'
    sudo apt-get update
    sudo apt-get install -y python3-venv
    python3 -m venv .venv
  fi
fi
PIPER_SDK_WHEEL="$(python3 scripts/verify_piper_sdk.py)"
PIPER_REQUIREMENTS=requirements/requirements-lock.txt
if ((PIPER_DEV)); then PIPER_REQUIREMENTS=requirements/requirements-dev-lock.txt; fi
if ! ((PIPER_NATIVE)); then
  base_lock="$(mktemp)"
  trap 'rm -f "$base_lock"' EXIT
  grep -Eiv '^(mujoco|glfw|pyopengl|absl-py|etils)==' "$PIPER_REQUIREMENTS" > "$base_lock"
  PIPER_REQUIREMENTS="$base_lock"
fi
if .venv/bin/python -m pip --version >/dev/null 2>&1; then PIPER_INSTALL=(.venv/bin/python -m pip install);
elif command -v uv >/dev/null; then PIPER_INSTALL=(uv pip install --python .venv/bin/python);
else printf '%s\n' 'venv 缺少 pip；请使用 python3 -m venv --upgrade .venv 恢复 pip。' >&2; exit 1; fi
if [[ -d vendor/wheels ]] && ! ((PIPER_DEV)); then
  if ! "${PIPER_INSTALL[@]}" --no-index --find-links vendor/wheels -r "$PIPER_REQUIREMENTS" "$PIPER_SDK_WHEEL"; then
    if ((PIPER_OFFLINE)); then printf '%s\n' '离线 wheel 与此解释器/平台不兼容。当前包面向 Linux x86_64 CPython 3.10/3.12。' >&2; exit 1; fi
    "${PIPER_INSTALL[@]}" -r "$PIPER_REQUIREMENTS" "$PIPER_SDK_WHEEL"
  fi
elif ((PIPER_OFFLINE)); then "${PIPER_INSTALL[@]}" --no-index --find-links vendor/wheels -r "$PIPER_REQUIREMENTS" "$PIPER_SDK_WHEEL";
else "${PIPER_INSTALL[@]}" -r "$PIPER_REQUIREMENTS" "$PIPER_SDK_WHEEL"; fi
if ((PIPER_BUILD)); then
  if ! command -v node >/dev/null; then printf '%s\n' '重建前端需要 Node >=20；预构建版运行不需要 Node。' >&2; exit 1; fi
  if ((PIPER_OFFLINE)); then (cd frontend && npm ci --offline --ignore-scripts && npm run build);
  else (cd frontend && npm ci --ignore-scripts && npm run build); fi
fi
.venv/bin/python scripts/check_web_assets.py
PIPER_NATIVE="$PIPER_NATIVE" .venv/bin/python scripts/check_environment.py
printf '%s\n' '安装检查完成。运行 ./start.sh，然后在浏览器打开 http://localhost:8000。'
