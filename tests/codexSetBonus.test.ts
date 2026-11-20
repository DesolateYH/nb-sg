import { describe, it, expect } from 'vitest'
import { emptyStats } from '../shared/stats'
import { emptyEquipped, type Equipped } from '../shared/equip'
import { ZERO_ATTRS } from '../shared/attrs'
import type { CodexInput } from '../shared/codexProgress'
import {
  CODEX_SETS, codexSetOf, setEquippedCount, setBonusOf, activeSetBonuses, setCollection,
} from '../shared/codexSetBonus'

function eq(over: Partial<Equipped> = {}): Equipped {
  return { ...emptyEquipped(), ...over }
}
function input(over: Partial<CodexInput> = {}): CodexInput {
  return {
    level: 1, stats: emptyStats(), inventory: [], equipped: emptyEquipped(),
    visited: ['cun'], ...over,
  }
}

describe('套装收集加成', () => {
  it('六套分三档稀有度，按 id 可查，非法 id 给 null', () => {
    expect(CODEX_SETS.length).toBe(6)
    expect([...new Set(CODEX_SETS.map((s) => s.rarity))].sort()).toEqual(['common', 'epic', 'rare'])
    expect(codexSetOf('chuhang')?.name).toBe('初行布衣')
    expect(codexSetOf('__proto__')).toBeNull()
    expect(codexSetOf(['chuhang'] as unknown as string)).toBeNull()
  })

  it('穿齐整套才给加成，缺一件或部位错配都不给', () => {
    const chuhang = codexSetOf('chuhang')!
    expect(setEquippedCount(chuhang, eq({ weapon: 'tiejian', armor: 'bujia' }))).toBe(2)
    expect(setBonusOf(chuhang, eq({ weapon: 'tiejian', armor: 'bujia' }))).toEqual({ ...ZERO_ATTRS, tizhi: 2, wuli: 1 })
    expect(setBonusOf(chuhang, eq({ weapon: 'tiejian' }))).toEqual(ZERO_ATTRS)
    // 布甲塞在武器位不算穿上
    expect(setEquippedCount(chuhang, eq({ weapon: 'bujia' }))).toBe(0)
    expect(setBonusOf(chuhang, eq({ weapon: 'bujia' }))).toEqual(ZERO_ATTRS)
  })

  it('三件套集齐给更高加成，穿戴判定按真实部位', () => {
    const jingtie = codexSetOf('jingtie')!
    const full = eq({ weapon: 'jingtiedao', armor: 'pijia', accessory: 'yupei' })
    expect(setEquippedCount(jingtie, full)).toBe(3)
    expect(setBonusOf(jingtie, full).wuli).toBe(4)
    expect(setEquippedCount(jingtie, eq({ weapon: 'jingtiedao', armor: 'pijia' }))).toBe(2)
  })

  it('当前激活的套装只列真正穿齐的', () => {
    const one = activeSetBonuses(eq({ weapon: 'tiejian', armor: 'bujia' }))
    expect(one.map((s) => s.setId)).toEqual(['chuhang'])
    expect(activeSetBonuses(emptyEquipped())).toEqual([])
  })

  it('坏装备输入全灭不抛：null / 数组 / 非字符串槽位', () => {
    expect(setEquippedCount(codexSetOf('chuhang')!, null as never)).toBe(0)
    expect(setBonusOf(codexSetOf('chuhang')!, [] as never)).toEqual(ZERO_ATTRS)
    expect(setBonusOf(null as never, emptyEquipped())).toEqual(ZERO_ATTRS)
    const weird = eq({ weapon: ['tiejian'] as unknown as never })
    expect(setEquippedCount(codexSetOf('chuhang')!, weird)).toBe(0)
    expect(activeSetBonuses(null as never)).toEqual([])
  })

  it('套装收集进度按持有计，背包与身上都算，坏条目不算', () => {
    const cols = setCollection(input({
      inventory: [{ itemId: 'tiejian', count: 1 }, { itemId: 'bogus' as never, count: 3 }],
      equipped: eq({ armor: 'bujia' }),
    }))
    const chuhang = cols.find((c) => c.setId === 'chuhang')!
    expect(chuhang.owned).toBe(2)
    expect(chuhang.need).toBe(2)
    expect(chuhang.complete).toBe(true)
    expect(cols.every((c) => c.owned <= c.need)).toBe(true)
  })
})
