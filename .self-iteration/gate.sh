#!/usr/bin/env bash
# 单轮门禁：先目标测试，再 typecheck（必须查退出码），最后红线计数。
set -uo pipefail
cd "$(dirname "$0")/.."
FILES=("$@")
if [ ${#FILES[@]} -eq 0 ]; then
  echo "usage: gate.sh <test-file...>"; exit 2
fi
npx vitest run --config vitest.fast.config.ts "${FILES[@]}" > /tmp/opencode/gate-vitest.log 2>&1
VT=$?
tail -5 /tmp/opencode/gate-vitest.log
if [ $VT -ne 0 ]; then echo "GATE FAIL: vitest exit=$VT"; exit 1; fi
npm run typecheck > /tmp/opencode/gate-tsc.log 2>&1
TC=$?
if [ $TC -ne 0 ]; then tail -20 /tmp/opencode/gate-tsc.log; echo "GATE FAIL: typecheck exit=$TC"; exit 1; fi
bash .self-iteration/redline-check.sh || exit 1
echo "GATE OK"
