import { describe, expect, it } from 'vitest'
import { soldUnits } from '../shared/stallProfit'

describe('soldUnits 摆出去的货按成交率折算卖出件数', () => {
  it('向下取整：成交率按百分比乘件数', () => {
    expect(soldUnits(10, 50)).toBe(5)
    expect(soldUnits(7, 50)).toBe(3)
    expect(soldUnits(10, 100)).toBe(10)
    expect(soldUnits(10, 0)).toBe(0)
  })

  it('成交率夹在 0 到 100 之间', () => {
    expect(soldUnits(10, 150)).toBe(10)
    expect(soldUnits(10, -5)).toBe(0)
  })

  it('件数非法（负数、小数、非安全整数）或成交率非有限时给 0', () => {
    expect(soldUnits(-1, 50)).toBe(0)
    expect(soldUnits(10.5, 50)).toBe(0)
    expect(soldUnits(10, NaN)).toBe(0)
    expect(soldUnits(10, Infinity)).toBe(0)
  })
})
