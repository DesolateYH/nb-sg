import { describe, it, expect } from 'vitest'
import { MOBS } from '../shared/mobs'
import { RARE_ELITE_STAT, rareEliteHpOf, rareEliteExpOf } from '../shared/rareEliteStat'

describe('稀有精英数值加成', () => {
  it('稀有精英的血/经验倍率都大于 1 —— 稀有就该更值钱更难打', () => {
    expect(RARE_ELITE_STAT.hp).toBeGreaterThan(1)
    expect(RARE_ELITE_STAT.exp).toBeGreaterThan(1)
  })

  it('血/经验按倍率向上取整，整数可读', () => {
    const base = MOBS.hongdiao
    expect(rareEliteHpOf('hongdiao')).toBe(Math.round(base.maxHp * RARE_ELITE_STAT.hp))
    expect(rareEliteExpOf('hongdiao')).toBe(Math.round(base.exp * RARE_ELITE_STAT.exp))
    expect(Number.isInteger(rareEliteHpOf('hongdiao'))).toBe(true)
  })

  it('未知怪种退化成 0，不抛不产 NaN', () => {
    for (const bad of ['nope', '', 'toString', '__proto__', 42, null] as any[]) {
      expect(rareEliteHpOf(bad)).toBe(0)
      expect(rareEliteExpOf(bad)).toBe(0)
    }
  })
})
