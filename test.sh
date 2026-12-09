#!/usr/bin/env bash
set -euo pipefail
cd -- "$(dirname -- "${BASH_SOURCE[0]}")"
export PIPER_HARDWARE=0 PIPER_ALLOW_MOTION=0
mkdir -p reports
.venv/bin/python -m pytest -q --junitxml=reports/pytest.xml
.venv/bin/python scripts/check_examples.py
printf '%s\n' '后端测试完成。前端自动化测试：启动 ./start.sh 后，在 frontend 执行 npm run test:e2e。'
