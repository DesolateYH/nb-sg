import { describe, expect, it } from 'vitest'
import { castDamageMultiplier, castBonusDamage, CAST_BONUS_CAP } from '../shared/castBonus'

describe('蓄气伤害加成：蓄得越久打得越疼（demo 自创）', () => {
  it('无蓄气时倍率 1，蓄气每多 1 秒 +0.5 倍', () => {
    expect(castDamageMultiplier(0)).toBe(1)
    expect(castDamageMultiplier(0.6)).toBeCloseTo(1.3, 10)
    expect(castDamageMultiplier(2)).toBeCloseTo(2, 10)
  })

  it('倍率封顶 3，防止超长蓄气失衡', () => {
    expect(CAST_BONUS_CAP).toBe(3)
    expect(castDamageMultiplier(100)).toBe(3)
  })

  it('伤害按倍率四舍五入', () => {
    expect(castBonusDamage(100, 0.6)).toBe(130)
    expect(castBonusDamage(101, 0.6)).toBe(131)
    expect(castBonusDamage(100, 0)).toBe(100)
  })

  it('脏输入不产 NaN / 负伤害', () => {
    expect(castDamageMultiplier(Number.NaN)).toBe(1)
    expect(castDamageMultiplier(-1)).toBe(1)
    expect(castBonusDamage(Number.NaN, 0.6)).toBe(0)
    expect(castBonusDamage(100, Number.NaN)).toBe(100)
  })
})
