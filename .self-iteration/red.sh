#!/usr/bin/env bash
# 抓 RED：目标测试 + 取失败原文前若干行。用法: red.sh <test-file>
set -uo pipefail
cd "$(dirname "$0")/.."
npx vitest run --config vitest.fast.config.ts "$1" > /tmp/opencode/red.log 2>&1
echo "RED exit=$?"
grep -E "Failed Tests|TypeError|AssertionError|FAIL|Tests " /tmp/opencode/red.log | head -8
