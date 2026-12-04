import { describe, expect, it } from 'vitest'
import { touchHoldCadence } from '../client/ui/touchHold'

/** 变异硬化：小数序号向下取整；负序号、NaN 上限都必须返回 null。 */
describe('touchHoldCadence 变异硬化', () => {
  it('小数序号向下取整：1.6 仍是第 1 拍，不提前到第 2 拍', () => {
    expect(touchHoldCadence(1.6, 100)).toBe(100)
    expect(touchHoldCadence(0.4, 100)).toBe(0)
    expect(touchHoldCadence(2.9, 50, Infinity)).toBe(100)
  })

  it('负序号返回 null，不能算出负的时刻', () => {
    expect(touchHoldCadence(-1, 100)).toBeNull()
  })

  it('上限为 NaN 时返回 null，不能当成无上限', () => {
    expect(touchHoldCadence(1, 100, NaN)).toBeNull()
  })
})
