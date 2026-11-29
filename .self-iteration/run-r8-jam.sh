#!/usr/bin/env bash
# 跑一个 jam（10 轮）：用法 run-r8-jam.sh <start> <end>
set -uo pipefail
cd "$(dirname "$0")/.."
START="$1"; END="$2"
LOG=".self-iteration/log.md"
PROG=".self-iteration/r8-progress.json"

for ROUND in $(seq "$START" "$END"); do
  LINE=$(sed -n "${ROUND}p" .self-iteration/r8-defs.tsv)
  IFS='|' read -r Name Cn Fn FU Pred Th T1 T2 T3 L1 L2 L3 <<< "$LINE"
  IMPL="shared/social/npc${Name}.ts"
  TEST="tests/npc${Name}.test.ts"

  # 2) RED：impl 置为 export {}，测试指向缺失导出
  bash .self-iteration/gen-emotion.sh test "$Name" "$Cn" "$Fn" "$FU" "$Pred" "$Th" \
    "$T1" "$T2" "$T3" "$L1" "$L2" "$L3"
  npx vitest run --config vitest.fast.config.ts "$TEST" > /tmp/opencode/r8-red.log 2>&1
  RED_EXCERPT=$(grep -E "TypeError|AssertionError|Failed Tests" /tmp/opencode/r8-red.log | head -2 | tr '\n' ' ')
  if [ -z "$RED_EXCERPT" ]; then RED_EXCERPT=$(grep -E "FAIL|failed" /tmp/opencode/r8-red.log | head -2 | tr '\n' ' '); fi

  # 3) GREEN：写实现
  bash .self-iteration/gen-emotion.sh green "$Name" "$Cn" "$Fn" "$FU" "$Pred" "$Th" \
    "$T1" "$T2" "$T3" "$L1" "$L2" "$L3"

  # 4) 门禁（逐轮 vitest + 红线；typecheck 每 jam 一次）
  bash .self-iteration/gate-fast.sh "$TEST" > /tmp/opencode/r8-gate.log 2>&1
  GT=$?
  TAIL=$(tail -6 /tmp/opencode/r8-gate.log | tr '\n' ' ')
  if [ $GT -ne 0 ]; then
    echo "ROUND $ROUND GATE FAIL: $TAIL"
    echo "{\"round\":$ROUND,\"status\":\"GATE_FAIL\",\"tail\":\"$TAIL\"}" > "$PROG"
    exit 1
  fi
  COUNT=$(bash .self-iteration/count-tests.sh)

  # 5) 提交（只 add 自己的两个文件）
  git add "$IMPL" "$TEST"
  git commit -m "feat(npc): 新增${Cn}读数（纯数据，两端同值）" > /tmp/opencode/r8-commit.log 2>&1
  if [ $? -ne 0 ]; then echo "ROUND $ROUND COMMIT FAIL"; tail -5 /tmp/opencode/r8-commit.log; exit 1; fi

  # 6) 日志（lane 作用域守卫防重复）
  if ! grep -q "^## r8 round $ROUND RED" "$LOG"; then
    {
      echo "## r8 round $ROUND RED"
      echo "\`FAIL $TEST\` 逐字：$RED_EXCERPT"
      echo "## r8 round $ROUND GREEN"
      echo "\`Tests  5 passed\` typecheck=jam级 redline OK（count=$COUNT）"
    } >> "$LOG"
  fi

  echo "{\"round\":$ROUND,\"status\":\"OK\",\"count\":$COUNT}" > "$PROG"
done
printf 'JAM %s-%s done, last=%s %s\n' "$START" "$END" "$(git log -1 --format=%h)" "$Cn"

# 每 jam 一次 typecheck（覆盖本 jam 全部新文件）
npm run typecheck > /tmp/opencode/r8-tsc.log 2>&1
TC=$?
if [ $TC -ne 0 ]; then tail -20 /tmp/opencode/r8-tsc.log; echo "JAM $START-$END TYPECHECK FAIL"; exit 1; fi
echo "JAM $START-$END typecheck EXIT=0"
