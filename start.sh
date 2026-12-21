#!/usr/bin/env bash
set -euo pipefail
PIPER_ROOT="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
cd "$PIPER_ROOT"
PIPER_BIND=127.0.0.1
PIPER_PORT=8000
PIPER_SELECTED_ROBOT=""
PIPER_SELECTED_CAN=""
PIPER_SELECTED_PROFILE=""
PIPER_DRY_RUN=0
export PIPER_HARDWARE=0 PIPER_ALLOW_MOTION=0
# CLI/config resolve these afresh. Old shell values must not select a device.
unset PIPER_CAN PIPER_PROFILE PIPER_ROBOT
while (($#)); do
  case "$1" in
    --hardware) export PIPER_HARDWARE=1; shift;;
    --allow-motion) export PIPER_HARDWARE=1 PIPER_ALLOW_MOTION=1; shift;;
    --robot) PIPER_SELECTED_ROBOT="${2:?缺少机械臂型号}"; shift 2;;
    --can) PIPER_SELECTED_CAN="${2:?缺少 CAN 接口名}"; shift 2;;
    --profile) PIPER_SELECTED_PROFILE="${2:?缺少硬件验收配置路径}"; shift 2;;
    --port) PIPER_PORT="${2:?缺少端口}"; shift 2;;
    --host) PIPER_BIND="${2:?缺少监听地址}"; shift 2;;
    --dry-run) PIPER_DRY_RUN=1; shift;;
    --help|-h) printf '%s
' '用法: ./start.sh [--robot piper|piper_x|nero|midi] [--hardware] [--allow-motion] [--can 名称] [--profile 配置文件] [--port 8000] [--host 127.0.0.1] [--dry-run]' '默认使用 config/connections.json 的 default_robot；仿真无需绑定 CAN。' '硬件模式从所选机型的连接配置读取接口，--can/--profile 可显式覆盖；--dry-run 只显示解析结果。'; exit 0;;
    *) printf '未知选项：%s
' "$1" >&2; exit 2;;
  esac
done
if [[ ! "$PIPER_PORT" =~ ^[0-9]{4,5}$ ]]; then printf '%s
' '端口必须为 1024～65535。' >&2; exit 2; fi
PIPER_PORT=$((10#$PIPER_PORT))
if ((PIPER_PORT<1024 || PIPER_PORT>65535)); then printf '%s
' '端口必须为 1024～65535。' >&2; exit 2; fi
if [[ ! "$PIPER_BIND" =~ ^[a-zA-Z0-9_.:-]{1,253}$ ]]; then printf '%s
' '监听地址格式无效。' >&2; exit 2; fi
PIPER_PYTHON=python3
if [[ -x .venv/bin/python ]]; then PIPER_PYTHON=.venv/bin/python; fi
PIPER_RESOLVE=("$PIPER_PYTHON" -m backend.connections)
if [[ -n "$PIPER_SELECTED_ROBOT" ]]; then PIPER_RESOLVE+=(--robot "$PIPER_SELECTED_ROBOT"); fi
if [[ -n "$PIPER_SELECTED_CAN" ]]; then PIPER_RESOLVE+=(--can "$PIPER_SELECTED_CAN"); fi
if [[ -n "$PIPER_SELECTED_PROFILE" ]]; then PIPER_RESOLVE+=(--profile "$PIPER_SELECTED_PROFILE"); fi
if [[ "$PIPER_HARDWARE" == 1 ]]; then PIPER_RESOLVE+=(--hardware); fi
if [[ "$PIPER_ALLOW_MOTION" == 1 ]]; then PIPER_RESOLVE+=(--allow-motion); fi
if ((PIPER_DRY_RUN)); then
  "${PIPER_RESOLVE[@]}"
  printf '网页监听 http://%s:%s
' "$PIPER_BIND" "$PIPER_PORT"
  exit 0
fi
PIPER_RESOLVED="$("${PIPER_RESOLVE[@]}" --lines)"
mapfile -t PIPER_RESOLVED_FIELDS <<< "$PIPER_RESOLVED"
export PIPER_ROBOT="${PIPER_RESOLVED_FIELDS[0]}"
export PIPER_CAN="${PIPER_RESOLVED_FIELDS[1]}"
export PIPER_PROFILE="${PIPER_RESOLVED_FIELDS[2]}"
if [[ "$PIPER_HARDWARE" == 1 && -z "$PIPER_SELECTED_CAN" ]]; then
  if ! ./can_check.sh --robot "$PIPER_ROBOT"; then
    printf '绑定接口检查未通过。先运行 ./can_up.sh --robot %s 查看计划，确认后添加 --apply，再重新启动。\n' "$PIPER_ROBOT" >&2
    exit 1
  fi
fi
if [[ ! -x .venv/bin/python ]] || [[ ! -f frontend/dist/index.html ]]; then printf '%s\n' '环境或前端缺失，请先运行 ./install.sh。' >&2; exit 1; fi
.venv/bin/python scripts/check_web_assets.py
.venv/bin/python -c 'import fastapi, uvicorn, numpy, scipy, websockets'
mkdir -p .runtime projects
exec 9>.runtime/server.lock
if ! flock -n 9; then printf '%s\n' '此目录已有 Piper Blocks 服务。请使用原窗口，或停止旧服务后重启。' >&2; exit 1; fi
if [[ "$PIPER_BIND" != 127.0.0.1 && "$PIPER_BIND" != localhost && "$PIPER_BIND" != ::1 ]]; then
  if [[ -z "${PIPER_ACCESS_TOKEN:-}" ]]; then
    if [[ ! -f .runtime/access-token ]]; then umask 077; .venv/bin/python -c 'import secrets; print(secrets.token_urlsafe(24))' > .runtime/access-token; fi
    export PIPER_ACCESS_TOKEN="$(cat .runtime/access-token)"
  fi
  printf '局域网访问需要会话口令。浏览器地址：http://<本机局域网IP>:%s/?access=%s\n' "$PIPER_PORT" "$PIPER_ACCESS_TOKEN"
else
  printf '打开浏览器：http://localhost:%s\n' "$PIPER_PORT"
fi
printf '机械臂：%s\n' "$PIPER_ROBOT"
if [[ "$PIPER_HARDWARE" == 1 ]]; then printf 'CAN 接口：%s\n验收配置：%s\n' "$PIPER_CAN" "$PIPER_PROFILE"; fi
if [[ "$PIPER_HARDWARE" == 0 ]]; then printf '%s\n' '模式：仿真。不会打开 CAN 或发送硬件命令。';
elif [[ "$PIPER_ALLOW_MOTION" == 0 ]]; then printf '模式：只读 CAN 观察，接口 %s。不会使能或发送运动命令。\n' "$PIPER_CAN";
else printf '%s\n' '模式：真机运动已开放。预演通过后可直接执行，无需解锁码。'; fi
exec .venv/bin/python -m uvicorn backend.app:app --host "$PIPER_BIND" --port "$PIPER_PORT" --workers 1 --ws-max-size 1600000 --log-level info
