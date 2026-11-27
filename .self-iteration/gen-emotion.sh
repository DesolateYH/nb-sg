#!/usr/bin/env bash
# 生成「NPC 情绪表」模块+测试：gen-emotion.sh <Name> <中文名> <fn> <fnUpper> <pred> <threshold> <h1|h2|x..text|h1|h2|x..level>
set -euo pipefail
cd "$(dirname "$0")/.."
Mode="$1"; Name="$2"; Cn="$3"; Fn="$4"; FU="$5"; Pred="$6"; Th="$7"; T1="$8"; T2="$9"; T3="${10}"; L1="${11}"; L2="${12}"; L3="${13}"
if [ "$Mode" = test ]; then
printf 'export {}\n' > "shared/social/npc${Name}.ts"
cat > "tests/npc${Name}.test.ts" <<EOF
import { describe, it, expect } from 'vitest'
import { ${FU}, ${Fn}Of, ${Fn}Line, ${Fn}Level, ${Pred}, ${Fn}Ids } from '../shared/social/npc${Name}'

describe('NPC ${Cn}', () => {
  it('每人都有${Cn}记录', () => {
    for (const key of Object.keys(${FU})) {
      const v = ${Fn}Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('${Fn}Of 返回副本，未知给 null', () => {
    const key = Object.keys(${FU})[0]
    const v = ${Fn}Of(key)!
    v.text = '污染'
    expect(${Fn}Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(${Fn}Of(bad)).toBeNull()
      expect(${Fn}Line(bad)).toBe('')
      expect(${Fn}Level(bad)).toBe(0)
      expect(${Pred}(bad)).toBe(false)
    }
  })

  it('${Fn}Ids 与表键一致', () => {
    expect(${Fn}Ids()).toEqual(Object.keys(${FU}))
  })

  it('${Fn}Level / ${Pred} 一致', () => {
    for (const key of Object.keys(${FU})) expect(${Fn}Level(key)).toBe(${Fn}Of(key)!.level)
    const hit = Object.keys(${FU}).find((k) => ${Fn}Level(k) >= ${Th})!
    expect(${Pred}(hit)).toBe(true)
    expect(${Pred}('nope')).toBe(false)
  })

  it('${Fn}Line 含文字', () => {
    const key = Object.keys(${FU})[0]
    expect(${Fn}Line(key)).toContain(${Fn}Of(key)!.text)
  })
})
EOF
exit 0
fi
cat > "shared/social/npc${Name}.ts" <<EOF
/**
 * NPC ${Cn} —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface ${Name} {
  text: string
  level: number
}

export const ${FU}: Record<string, ${Name}> = {
  huolang: { text: '${T1}', level: ${L1} },
  tiejiang: { text: '${T2}', level: ${L2} },
  xuanshangpai: { text: '${T3}', level: ${L3} },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): ${Name} | null => {
  if (!isNpc(id) || !${FU}[id]) return null
  return { ...${FU}[id] }
}

/** ${Cn}（副本），未知给 null */
export function ${Fn}Of(id: unknown): ${Name} | null { return find(id) }
/** 文字，未知给空串 */
export function ${Fn}Line(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function ${Fn}Level(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=${Th}） */
export function ${Pred}(id: unknown): boolean { return ${Fn}Level(id) >= ${Th} }
/** 全部 NPC id */
export function ${Fn}Ids(): string[] { return Object.keys(${FU}) }
EOF
