#!/usr/bin/env bash
# jam 内逐轮门禁：只跑目标测试 + 静态红线；typecheck 由 run-r8-jam.sh 每 jam 跑一次。
set -uo pipefail
cd "$(dirname "$0")/.."
FILES=("$@")
npx vitest run --config vitest.fast.config.ts "${FILES[@]}" > /tmp/opencode/gate-fast-vitest.log 2>&1
VT=$?
tail -4 /tmp/opencode/gate-fast-vitest.log
if [ $VT -ne 0 ]; then echo "GATE-FAST FAIL: vitest exit=$VT"; exit 1; fi
bash .self-iteration/redline-check.sh || exit 1
echo "GATE-FAST OK"
