import { describe, expect, it } from 'vitest'
import { wearDurability, repairDurability, durabilityEffectMul, DURABILITY_MAX } from '../shared/durability'

describe('装备耐久：战斗消耗与修复（demo 自创）', () => {
  it('每次受击扣耐久，最低 0', () => {
    expect(wearDurability(100, 3)).toBe(97)
    expect(wearDurability(2, 10)).toBe(0)
    expect(wearDurability(100, 0)).toBe(100)
  })

  it('修复不超过上限', () => {
    expect(repairDurability(50, 20, 100)).toBe(70)
    expect(repairDurability(95, 20, 100)).toBe(100)
    expect(repairDurability(100, 20, 100)).toBe(100)
  })

  it('耐久耗尽时装备效果减半，否则不变', () => {
    expect(durabilityEffectMul(50)).toBe(1)
    expect(durabilityEffectMul(0)).toBeCloseTo(0.5, 10)
    expect(durabilityEffectMul(-10)).toBeCloseTo(0.5, 10)
  })

  it('脏输入不产 NaN / 负耐久', () => {
    expect(wearDurability(Number.NaN, 3)).toBe(0)
    expect(wearDurability(100, Number.NaN)).toBe(100)
    expect(repairDurability(50, Number.NaN, 100)).toBe(50)
    expect(DURABILITY_MAX).toBe(100)
  })
})
