import { describe, expect, it } from 'vitest'
import { critMultiplierOf, critRateOf } from '../shared/crit'
import { ZERO_ATTRS, type Attrs } from '../shared/attrs'

const a = (wuli: number, zhili: number, tizhi: number, minjie: number): Attrs =>
  ({ wuli, zhili, tizhi, minjie })

describe('暴击：敏捷派生的暴击率与主属性派生的暴击倍率', () => {
  it('敏捷 0 也有基础暴击率 5%', () => {
    expect(critRateOf(ZERO_ATTRS)).toBeCloseTo(0.05, 10)
  })

  it('每点敏捷 +0.5% 暴击率', () => {
    expect(critRateOf(a(0, 0, 0, 8))).toBeCloseTo(0.09, 10)
    expect(critRateOf(a(0, 0, 0, 4))).toBeCloseTo(0.07, 10)
  })

  it('暴击率封顶 50%，敏捷再高也不越过', () => {
    expect(critRateOf(a(0, 0, 0, 1000))).toBe(0.5)
  })

  it('非有限 / 负敏捷按 0 处理，不产生 NaN 或负暴击率', () => {
    expect(critRateOf(a(0, 0, 0, Number.NaN))).toBeCloseTo(0.05, 10)
    expect(critRateOf(a(0, 0, 0, -5))).toBeCloseTo(0.05, 10)
  })

  it('暴击倍率基础 1.5，主属性越高越高，但封顶 2.5', () => {
    expect(critMultiplierOf(ZERO_ATTRS)).toBeCloseTo(1.5, 10)
    expect(critMultiplierOf(a(100, 0, 0, 0))).toBeCloseTo(1.7, 10)
    expect(critMultiplierOf(a(0, 100, 0, 0))).toBeCloseTo(1.7, 10)
    expect(critMultiplierOf(a(1000, 0, 0, 0))).toBe(2.5)
  })

  it('脏属性对象不抛错，按全零处理', () => {
    expect(critRateOf(undefined as unknown as Attrs)).toBeCloseTo(0.05, 10)
    expect(critMultiplierOf(null as unknown as Attrs)).toBeCloseTo(1.5, 10)
  })
})
