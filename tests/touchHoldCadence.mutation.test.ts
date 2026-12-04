import { describe, expect, it } from 'vitest'
import { touchHoldCadence } from '../client/ui/touchHold'

/** 变异硬化：序号按向下取整（小数序号不能被四舍五入到下一拍）。 */
describe('touchHoldCadence 变异硬化', () => {
  it('小数序号向下取整：1.6 仍是第 1 拍，不提前到第 2 拍', () => {
    expect(touchHoldCadence(1.6, 100)).toBe(100)
    expect(touchHoldCadence(0.4, 100)).toBe(0)
    expect(touchHoldCadence(2.9, 50, Infinity)).toBe(100)
  })
})
