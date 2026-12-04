import { describe, expect, it } from 'vitest'
import { ZERO_ATTRS } from '../shared/attrs'
import { enhanceBonus, enhanceCost } from '../shared/equipEnhance'

describe('equipEnhance 变异硬化', () => {
  it('强化费用基数 10，每级加 10：0 级 10，1 级 20', () => {
    expect(enhanceCost(0)).toBe(10)
    expect(enhanceCost(1)).toBe(20)
  })

  it('强化等级小数向下取整：1.5 级的费用按 1 级算（20），不进位成 2 级（30）', () => {
    expect(enhanceCost(1.5)).toBe(20)
  })

  it('属性恰为 1 点时强化 0 级仍保留 1 点', () => {
    expect(enhanceBonus({ ...ZERO_ATTRS, wuli: 1 }, 0).wuli).toBe(1)
  })

  it('属性小数向下取整：2.5 点按 2 点计', () => {
    expect(enhanceBonus({ ...ZERO_ATTRS, wuli: 2.5 }, 0).wuli).toBe(2)
  })

  it('字符串属性按 0 计，不参与强化', () => {
    expect(enhanceBonus({ ...ZERO_ATTRS, wuli: '5' as unknown as number }, 0).wuli).toBe(0)
  })

  it('强化后溢出为无穷的属性归零，而不是写出无穷', () => {
    expect(enhanceBonus({ ...ZERO_ATTRS, wuli: Number.MAX_VALUE }, 0).wuli).toBe(0)
  })
})
