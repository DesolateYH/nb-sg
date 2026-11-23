import { describe, expect, it } from 'vitest'
import { ENHANCE_MAX, enhanceBonus, enhanceCost } from '../shared/equipEnhance'

describe('装备强化 +N（demo 自创）', () => {
  it('+0 逐位不变，每级 +10%', () => {
    const base = { wuli: 10, zhili: 0, tizhi: 20, minjie: 3 }
    expect(enhanceBonus(base, 0)).toEqual(base)
    expect(enhanceBonus(base, 1)).toEqual({ wuli: 11, zhili: 0, tizhi: 22, minjie: 3 })
    expect(enhanceBonus(base, 2)).toEqual({ wuli: 12, zhili: 0, tizhi: 24, minjie: 3 })
  })

  it('整数倍率不因浮点误差少算 1 点（45×1.4 必须是 63 不是 62）', () => {
    expect(enhanceBonus({ wuli: 45, zhili: 0, tizhi: 0, minjie: 0 }, 4).wuli).toBe(63)
    expect(enhanceBonus({ wuli: 85, zhili: 0, tizhi: 0, minjie: 0 }, 4).wuli).toBe(119)
  })

  it('强化上限 +10', () => {
    expect(ENHANCE_MAX).toBe(10)
    const base = { wuli: 10, zhili: 0, tizhi: 0, minjie: 0 }
    expect(enhanceBonus(base, 100)).toEqual(enhanceBonus(base, 10))
  })

  it('强化费用随等级增长', () => {
    expect(enhanceCost(0)).toBeGreaterThan(0)
    expect(enhanceCost(5)).toBeGreaterThan(enhanceCost(1))
    expect(enhanceCost(100)).toBe(enhanceCost(ENHANCE_MAX))
  })

  it('脏输入不产 NaN / 负属性', () => {
    expect(enhanceBonus(null as never, 1)).toEqual({ wuli: 0, zhili: 0, tizhi: 0, minjie: 0 })
    expect(enhanceBonus({ wuli: 10, zhili: 0, tizhi: 0, minjie: 0 }, Number.NaN))
      .toEqual({ wuli: 10, zhili: 0, tizhi: 0, minjie: 0 })
    expect(enhanceCost(Number.NaN)).toBe(enhanceCost(0))
  })
})
