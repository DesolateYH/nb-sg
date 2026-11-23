import { describe, it, expect } from 'vitest'
import { emptyStats } from '../shared/stats'
import { emptyEquipped } from '../shared/equip'
import { CODEX_TOTAL, codexCountByCategory, CODEX_RARITIES } from '../shared/codexIndex'
import { codexProgress, type CodexInput } from '../shared/codexProgress'

function base(over: Partial<CodexInput> = {}): CodexInput {
  return {
    level: 1, stats: emptyStats(), inventory: [], equipped: emptyEquipped(),
    visited: ['cun'], ...over,
  }
}

describe('图鉴收集进度', () => {
  it('开局只点亮出生地地标，百分比与分类统计对得上', () => {
    const p = codexProgress(base())
    expect(p.lit).toBe(1)
    expect(p.litIds).toContain('landmark:cun')
    expect(p.total).toBe(CODEX_TOTAL)
    expect(p.percent).toBe(Math.round((1 / CODEX_TOTAL) * 100))
    expect(p.byCategory.landmark).toEqual({ lit: 1, total: codexCountByCategory().landmark })
    expect(p.byCategory.mob.lit).toBe(0)
  })

  it('怪物按累计击杀阈值点亮，精英单独按精英击杀数点亮', () => {
    const p1 = codexProgress(base({ stats: { ...emptyStats(), kills: 5 } }))
    expect(p1.litIds).toContain('mob:zhuyeqing')
    expect(p1.litIds).toContain('mob:xiaomihou')
    expect(p1.litIds).not.toContain('mob:hongdiao')
    const p2 = codexProgress(base({ stats: { ...emptyStats(), kills: 15, elites: 1 } }))
    expect(p2.litIds).toContain('mob:hongdiao')
    expect(p2.litIds).toContain('mob:elite')
  })

  it('装备与采集物按持有点亮，穿在身上也算持有', () => {
    const p = codexProgress(base({
      inventory: [{ itemId: 'tiejian', count: 1 }, { itemId: 'zhusun', count: 2 }],
      equipped: { weapon: 'bujia', armor: null, accessory: null },
    }))
    expect(p.litIds).toContain('equip:tiejian')
    expect(p.litIds).toContain('equip:bujia')
    expect(p.litIds).toContain('gather:zhusun')
    expect(p.litIds).not.toContain('gather:canyu')
  })

  it('重复的、未知的、坏形状的 visited / 背包条目都不制造假点亮', () => {
    const p = codexProgress(base({
      visited: ['cun', 'cun', 'nope', 42 as unknown as string],
      inventory: [
        { itemId: 'tiejian', count: 0 },
        { itemId: 'bogus' as never, count: 3 },
        null as never,
      ],
    }))
    expect(p.litIds.filter((x) => x === 'landmark:cun')).toHaveLength(1)
    expect(p.litIds).not.toContain('equip:tiejian')
    expect(p.litIds).not.toContain('equip:bogus')
    expect(p.lit).toBe(1)
  })

  it('坏输入一律全灭但不抛：null / 缺 stats / NaN / 数组形态的 equipped', () => {
    expect(codexProgress(null as never).lit).toBe(0)
    expect(codexProgress({ level: 1 } as never).lit).toBe(0)
    const bad = base({ stats: { ...emptyStats(), kills: NaN } })
    expect(codexProgress(bad).lit).toBe(0)
    const badEq = base({ equipped: [] as never })
    expect(codexProgress(badEq).lit).toBe(0)
    expect(codexProgress(base()).byRarity).toHaveProperty(CODEX_RARITIES[0])
  })

  it('分类与稀有度两套统计各自求和等于总数', () => {
    const p = codexProgress(base({ stats: { ...emptyStats(), kills: 30, elites: 2 } }))
    const catSum = Object.values(p.byCategory).reduce((n, x) => n + x.lit, 0)
    const rarSum = Object.values(p.byRarity).reduce((n, x) => n + x.lit, 0)
    expect(catSum).toBe(p.lit)
    expect(rarSum).toBe(p.lit)
    expect(Object.values(p.byCategory).reduce((n, x) => n + x.total, 0)).toBe(CODEX_TOTAL)
  })
})
