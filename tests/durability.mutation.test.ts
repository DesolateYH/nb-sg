import { describe, expect, it } from 'vitest'
import { isBroken, repairDurability, wearDurability } from '../shared/durability'

describe('durability 变异硬化', () => {
  it('负数或无穷的当前耐久按 0 计，修复后不能凭空变出耐久', () => {
    expect(repairDurability(-5, 0, 100)).toBe(0)
    expect(repairDurability(Number.POSITIVE_INFINITY, 0, 100)).toBe(0)
  })

  it('半点耐久仍未耗尽，原样保留', () => {
    expect(repairDurability(0.5, 0, 100)).toBe(0.5)
    expect(isBroken(0.5)).toBe(false)
  })

  it('剩余 1 点耐久仍未耗尽', () => {
    expect(isBroken(1)).toBe(false)
  })

  it('受击次数小数向下取整：2.5 次 × 每次 3 点 = 扣 6 点', () => {
    expect(wearDurability(100, 2.5, 3)).toBe(94)
  })

  it('扣减结果溢出为无穷时按 0 处理，而不是写出 1', () => {
    expect(wearDurability(0, Number.MAX_VALUE, Number.MAX_VALUE)).toBe(0)
  })

  it('修复上限恰为 1 时仍可修到 1 点', () => {
    expect(repairDurability(0, 1, 1)).toBe(1)
  })

  it('修复上限为 0 时结果为 0，不回落成 1', () => {
    expect(repairDurability(5, 5, 0)).toBe(0)
  })
})
