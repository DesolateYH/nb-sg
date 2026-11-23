import { describe, expect, it } from 'vitest'
import { repeatMultiplier, repeatDamage, REPEAT_FLOOR } from '../shared/diminishing'

describe('重复命中递减：防站桩刷同一目标（demo 自创）', () => {
  it('第1次不减，之后每次-15%', () => {
    expect(repeatMultiplier(1)).toBe(1)
    expect(repeatMultiplier(2)).toBeCloseTo(0.85, 10)
    expect(repeatMultiplier(3)).toBeCloseTo(0.7, 10)
  })

  it('递减有下限 40%，不会归零', () => {
    expect(REPEAT_FLOOR).toBeCloseTo(0.4, 10)
    expect(repeatMultiplier(100)).toBe(REPEAT_FLOOR)
  })

  it('伤害按倍率四舍五入', () => {
    expect(repeatDamage(100, 1)).toBe(100)
    expect(repeatDamage(100, 2)).toBe(85)
    expect(repeatDamage(100, 100)).toBe(40)
  })

  it('递减倍率的浮点误差不吞掉四舍五入（45×0.7 必须是 32）', () => {
    expect(repeatDamage(45, 3)).toBe(32)
    expect(repeatDamage(85, 3)).toBe(60)
  })

  it('脏输入不产 NaN / 负伤害', () => {
    expect(repeatMultiplier(Number.NaN)).toBe(1)
    expect(repeatMultiplier(-3)).toBe(1)
    expect(repeatDamage(Number.NaN, 2)).toBe(0)
    expect(repeatDamage(100, Number.NaN)).toBe(100)
  })
})
