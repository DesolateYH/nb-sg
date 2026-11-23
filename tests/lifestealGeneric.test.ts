import { describe, expect, it } from 'vitest'
import { lifestealAmount, lifestealRatio } from '../shared/lifesteal'

describe('通用吸血（demo 自创）', () => {
  it('吸血量 = 实际伤害 × 比例，向下取整', () => {
    expect(lifestealAmount(100, 0.1, 50, 200)).toBe(10)
    expect(lifestealAmount(99, 0.5, 50, 200)).toBe(49)
  })

  it('不会超过缺失血量，满血时不回血', () => {
    expect(lifestealAmount(100, 0.5, 195, 200)).toBe(5)
    expect(lifestealAmount(100, 0.5, 200, 200)).toBe(0)
  })

  it('比例按层数叠加（每层 +perStack），夹在 0~1', () => {
    expect(lifestealRatio(0.1, 2, 0.05)).toBeCloseTo(0.2, 10)
    expect(lifestealRatio(0.1, 100, 0.05)).toBe(1)
    expect(lifestealRatio(0.1, -1, 0.05)).toBeCloseTo(0.1, 10)
  })

  it('脏输入不产 NaN / 负回血', () => {
    expect(lifestealAmount(Number.NaN, 0.1, 50, 200)).toBe(0)
    expect(lifestealAmount(100, Number.NaN, 50, 200)).toBe(0)
    expect(lifestealAmount(100, 0.1, Number.NaN, 200)).toBe(0)
    expect(lifestealRatio(Number.NaN, 1, 0.05)).toBe(0)
  })
})
