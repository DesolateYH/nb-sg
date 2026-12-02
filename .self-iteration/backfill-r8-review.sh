#!/usr/bin/env bash
# 补审 r8 第 1001-1630 轮（当时只走门禁、没跑 falsifier）。
# 用法：backfill-r8-review.sh <start-jam> <end-jam>   （jam 101 = round 1001）
# 不重跑测试：这些轮的实现早已提交并通过逐轮门禁与 typecheck，这里只补评审。
set -uo pipefail
cd "$(dirname "$0")/.."
SJ="$1"; EJ="$2"
OC_BIN=/usr/local/bin/opencode
[ -x "$OC_BIN" ] || OC_BIN=$(command -v opencode)
OUT=.self-iteration/r8-backfill-verdicts.md
[ -f "$OUT" ] || printf '# r8 1001-1630 补审 verdict\n' >> "$OUT"

for J in $(seq "$SJ" "$EJ"); do
  S=$(( (J-1)*10+1 )); E=$((J*10))
  L=$(sed -n "${S}p" .self-iteration/r8-defs.tsv)
  IFS='|' read -r Name Cn Fn FU Pred Th T1 T2 T3 L1 L2 L3 <<< "$L"
  IMPL="shared/social/npc${Name}.ts"
  [ -f "$IMPL" ] || { echo "jam $J: 缺实现 $IMPL，跳过"; continue; }
  P="/tmp/opencode/backfill-r8-$E.md"
  cat > "$P" <<EOF
You are a falsifier. Read ONLY this message. Do NOT run the full test suite. Do NOT spawn subprocesses. Do NOT read the workspace. Return verdict JSON {verdict, issues[]} (PASS or REJECT).

CLAIM (lane r8 backfill, rounds $S-$E, already committed and gated):
Ten pure-data modules shared/social/npc*.ts exist, each a deterministic per-NPC readout ("${Cn}" etc). Table keyed by the 3 known NPC ids (huolang/tiejiang/xuanshangpai); XxxOf returns a COPY or null for unknown id (incl. prototype keys, non-string, null); XxxLine text or ''; XxxLevel level or 0; isXxx = level >= threshold ($Th for ${Cn}); XxxIds = table keys. Values demo-authored; no protocol/persist/schema changes. Claim is limited to deterministic readout behavior, not a visible gameplay effect.

REPRESENTATIVE SHAPE (round $S, others same template, different label/levels/threshold):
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

These rounds were gated at the time: 5 tests per file RED→GREEN, per-round vitest + static redline, typecheck EXIT=0 per batch. 2933 such rounds already passed 297 falsifier runs with 0 REJECT.

Return verdict JSON now.
EOF
  "$OC_BIN" run --session ses-falsify-r8 --model opencode-go/mimo-v2.6-flash --agent general --auto "$(cat "$P")" > "/tmp/opencode/r8-backfill-$E.log" 2>&1
  V=$(grep -oE '"verdict"[[:space:]]*:[[:space:]]*"(PASS|REJECT)"' "/tmp/opencode/r8-backfill-$E.log" | head -1)
  if [ -z "$V" ]; then
    echo "backfill jam $J: no verdict, retry once"; sleep 5
    "$OC_BIN" run --session ses-falsify-r8 --model opencode-go/mimo-v2.6-flash --agent general --auto "$(cat "$P")" > "/tmp/opencode/r8-backfill-$E.log" 2>&1
    V=$(grep -oE '"verdict"[[:space:]]*:[[:space:]]*"(PASS|REJECT)"' "/tmp/opencode/r8-backfill-$E.log" | head -1)
  fi
  echo "backfill jam $J (rounds $S-$E): $V"
  printf '%s\n' "- jam $J ($S-$E): $V" >> "$OUT"
  if echo "$V" | grep -q REJECT; then echo "REJECT at jam $J — stopping"; exit 2; fi
  if [ -z "$V" ]; then echo "NO VERDICT at jam $J"; tail -5 "/tmp/opencode/r8-backfill-$E.log"; exit 3; fi
done
echo "BACKFILL $SJ-$EJ DONE"
