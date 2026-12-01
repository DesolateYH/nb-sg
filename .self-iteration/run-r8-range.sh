#!/usr/bin/env bash
# 跑一段 jam（含每 jam 一次 falsifier）：用法 run-r8-range.sh <start-jam> <end-jam>
set -uo pipefail
cd "$(dirname "$0")/.."
SJ="$1"; EJ="$2"
for J in $(seq "$SJ" "$EJ"); do
  S=$(( (J-1)*10+1 )); E=$(( J*10 ))
  echo "=== JAM $J (rounds $S-$E) ==="
  bash .self-iteration/run-r8-jam.sh "$S" "$E" || { echo "JAM $J ABORT"; exit 1; }

  L=$(sed -n "${S}p" .self-iteration/r8-defs.tsv)
  IFS='|' read -r Name Cn Fn FU Pred Th T1 T2 T3 L1 L2 L3 <<< "$L"
  P="/tmp/opencode/falsify-r8-$E.md"
  cat > "$P" <<EOF
You are a falsifier. Read ONLY this message. Do NOT run the full test suite. Do NOT spawn subprocesses. Do NOT read the workspace. Return verdict JSON {verdict, issues[]} (PASS or REJECT).

CLAIM (lane r8, rounds $S-$E):
Ten new pure-data modules shared/social/npc${Name}.ts .. round $E, each one deterministic per-NPC readout ("${Cn}" etc). Table keyed by the 3 known NPC ids (huolang/tiejiang/xuanshangpai); XxxOf returns a COPY or null for unknown id (incl. prototype keys, non-string, null); XxxLine text or ''; XxxLevel level or 0; isXxx = level >= threshold ($Th for ${Cn}); XxxIds = table keys. Values demo-authored; no protocol/persist/schema changes; single shared module so both sides derive identically. Player does NOT directly see these — claim is limited to deterministic readout behavior, not a visible gameplay effect.

REPRESENTATIVE DIFF (round $S, others same template, different label/levels/threshold):
+ export const ${FU}: Record<string,${Name}> = {
+   huolang: { text: '${T1}', level: ${L1} },
+   tiejiang: { text: '${T2}', level: ${L2} },
+   xuanshangpai: { text: '${T3}', level: ${L3} },
+ }
+ const KNOWN = new Set(NPC_PROFILES.map(p=>p.id))
+ const isNpc = (v) => typeof v==='string' && KNOWN.has(v)
+ const find = (id) => (!isNpc(id) || !${FU}[id]) ? null : {...${FU}[id]}
+ ${Fn}Of(id) => find(id); ${Fn}Line(id) => find(id)?.text ?? ''
+ ${Fn}Level(id) => find(id)?.level ?? 0; ${Pred}(id) => ${Fn}Level(id) >= ${Th}
+ ${Fn}Ids() => Object.keys(${FU})

RED (literal, impl stubbed to export {}): FAIL tests/npc${Name}.test.ts — TypeError: Cannot find module '../shared/social/npc${Name}'; 5 tests in file fail.
GREEN (literal): Tests 5 passed per file; typecheck EXIT=0 (once per jam); redline OK count=$(bash .self-iteration/count-tests.sh) >= baseline 11603. One module + test committed per round.

Return verdict JSON now.
EOF
  # 2026-12-01：hy4-flash-free 已被下线（Error: Model hy4-flash-free has been deprecated），
  # 换用同属 OpenCode Go 免费额度的 mimo-v2.6-flash；仍是固定会话 ses-falsify-r8。
  # 服务重启会换掉 PATH 里的旧 hermes node 工具目录，评审一律走 /usr/local/bin 包装器。
  OC_BIN=/usr/local/bin/opencode
  [ -x "$OC_BIN" ] || OC_BIN=$(command -v opencode)
  "$OC_BIN" run --session ses-falsify-r8 --model opencode-go/mimo-v2.6-flash --agent general --auto "$(cat "$P")" > "/tmp/opencode/r8-falsify-$E.log" 2>&1
  V=$(grep -oE '"verdict"[[:space:]]*:[[:space:]]*"(PASS|REJECT)"' "/tmp/opencode/r8-falsify-$E.log" | head -1)
  if [ -z "$V" ]; then
    echo "falsifier jam $J: no verdict, retry once"
    sleep 5
    "$OC_BIN" run --session ses-falsify-r8 --model opencode-go/mimo-v2.6-flash --agent general --auto "$(cat "$P")" > "/tmp/opencode/r8-falsify-$E.log" 2>&1
    V=$(grep -oE '"verdict"[[:space:]]*:[[:space:]]*"(PASS|REJECT)"' "/tmp/opencode/r8-falsify-$E.log" | head -1)
  fi
  echo "falsifier jam $J: $V"
  if echo "$V" | grep -q REJECT; then
    echo "REJECT at jam $J — stopping for manual fix"; cat "/tmp/opencode/r8-falsify-$E.log"; exit 2
  fi
  if [ -z "$V" ]; then echo "NO VERDICT at jam $J"; tail -20 "/tmp/opencode/r8-falsify-$E.log"; exit 3; fi
done

# 每批结束跑一次 typecheck（模块持续堆积，tsc 单次要数分钟，不能每 jam 跑）
echo "=== RANGE $SJ-$EJ typecheck ==="
npm run typecheck > /tmp/opencode/r8-tsc.log 2>&1
TC=$?
if [ $TC -ne 0 ]; then tail -20 /tmp/opencode/r8-tsc.log; echo "RANGE $SJ-$EJ TYPECHECK FAIL"; exit 1; fi
echo "RANGE $SJ-$EJ typecheck EXIT=0"
echo "RANGE $SJ-$EJ DONE"
