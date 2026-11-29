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
  opencode run --session ses-falsify-r8 --model opencode-go/hy4-flash-free --agent general --auto "$(cat "$P")" > "/tmp/opencode/r8-falsify-$E.log" 2>&1
  V=$(grep -oE '"verdict"[[:space:]]*:[[:space:]]*"(PASS|REJECT)"' "/tmp/opencode/r8-falsify-$E.log" | head -1)
  echo "falsifier jam $J: $V"
  if echo "$V" | grep -q REJECT; then
    echo "REJECT at jam $J — stopping for manual fix"; cat "/tmp/opencode/r8-falsify-$E.log"; exit 2
  fi
  if [ -z "$V" ]; then echo "NO VERDICT at jam $J"; tail -20 "/tmp/opencode/r8-falsify-$E.log"; exit 3; fi
done
echo "RANGE $SJ-$EJ DONE"
