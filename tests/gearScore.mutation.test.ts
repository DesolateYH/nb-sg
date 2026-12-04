import { describe, expect, it } from 'vitest'
import { EQUIPS, type Equipped } from '../shared/equip'
import { EQUIP_SETS } from '../shared/equipEffect'
import { gearScoreOf, gearScoreTier } from '../shared/gearScore'

const ATTRS = ['wuli', 'zhili', 'tizhi', 'minjie'] as const

/** 单件装备的计分口径：等级 × 10 + 四项属性之和（未给的按 0）× 2 */
const itemScore = (id: string): number => {
  const d = EQUIPS[id as keyof typeof EQUIPS]!
  const sum = ATTRS.reduce((s, k) => s + ((d.bonus as Partial<Record<string, number>>)[k] ?? 0), 0)
  return d.level * 10 + sum * 2
}

describe('gearScore 变异硬化', () => {
  it('铁剑 1 级、只有武力 4：计 18 分，缺的三项属性按 0 计而不是 1', () => {
    expect(itemScore('tiejian')).toBe(18)
    expect(gearScoreOf({ weapon: 'tiejian' } as unknown as Equipped)).toBe(18)
  })

  it('不存在的装备 id 与错部位的装备计 0，不抛错', () => {
    expect(gearScoreOf({ weapon: 'no_such_item' } as unknown as Equipped)).toBe(0)
    expect(gearScoreOf({ weapon: 'pijia' } as unknown as Equipped)).toBe(0)
  })

  it('凑齐一套的各件计分之和再 +20', () => {
    const pieces = EQUIP_SETS[0].pieces as Record<string, string>
    const sum = Object.keys(pieces).reduce((s, part) => s + itemScore(pieces[part]), 0)
    expect(gearScoreOf(EQUIP_SETS[0].pieces as unknown as Equipped)).toBe(sum + 20)
  })

  it('档位边界：500 起为精良，5000 起为卓越，499 仍为粗糙', () => {
    expect(gearScoreTier(499)).toBe('粗糙')
    expect(gearScoreTier(500)).toBe('精良')
    expect(gearScoreTier(5000)).toBe('卓越')
  })

  it('无穷战力是脏输入，按粗糙计而不升档', () => {
    expect(gearScoreTier(Number.POSITIVE_INFINITY)).toBe('粗糙')
  })
})
