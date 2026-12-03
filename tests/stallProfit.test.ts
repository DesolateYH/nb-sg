import { describe, expect, it } from 'vitest'
import { perUnitNet, soldUnits } from '../shared/stallProfit'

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

describe('perUnitNet 摊位上一件货成交后卖家实得', () => {
  it('免税额度内原价到手，超出部分按交易税扣', () => {
    expect(perUnitNet(100)).toBe(100) // 恰好是免税额度，不扣
    expect(perUnitNet(300)).toBe(290) // 计税基数 200，税 10
  })

  it('单价非正整数返回 null', () => {
    expect(perUnitNet(0)).toBeNull()
    expect(perUnitNet(2.5)).toBeNull()
    expect(perUnitNet(NaN)).toBeNull()
  })
})
