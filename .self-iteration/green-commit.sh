#!/usr/bin/env bash
# GREEN 门禁 + 提交。用法: green-commit.sh <test-file> <中文提交信息>
set -uo pipefail
cd "$(dirname "$0")/.."
TEST="$1"; MSG="$2"
npx vitest run --config vitest.fast.config.ts "$TEST" > /tmp/opencode/green.log 2>&1
VT=$?
tail -4 /tmp/opencode/green.log
if [ $VT -ne 0 ]; then echo "GATE FAIL: vitest exit=$VT"; exit 1; fi
npm run typecheck > /tmp/opencode/tc.log 2>&1
TC=$?
if [ $TC -ne 0 ]; then tail -20 /tmp/opencode/tc.log; echo "GATE FAIL: typecheck exit=$TC"; exit 1; fi
echo "typecheck EXIT=0"
bash .self-iteration/redline-check.sh || exit 1
git add -A
git commit -m "$MSG" > /tmp/opencode/commit.log 2>&1
echo "commit exit=$? $(git log -1 --format=%h)"
tail -2 /tmp/opencode/commit.log
