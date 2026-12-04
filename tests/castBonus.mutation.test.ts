import { describe, expect, it } from 'vitest'
import { castBonusDamage } from '../shared/castBonus'

describe('蓄气伤害变异硬化：放大后溢出归零', () => {
  it('蓄气倍率封顶后乘法溢出为 Infinity 时归零，不把 Infinity 当伤害', () => {
    expect(castBonusDamage(Number.MAX_VALUE, 10)).toBe(0)
  })
})
