import { describe, expect, it } from 'vitest'
import { shatterDamage, shatterMultiplier } from '../shared/frostburn'
import { type StatusInstance } from '../shared/status'

const control = (remain: number): StatusInstance => ({ id: 'xuanyun', remain, mag: 0 }) as StatusInstance

describe('frostburn 变异硬化', () => {
  it('剩余 1 秒的控制状态仍然触发碎裂，倍率 1.3', () => {
    expect(shatterMultiplier([control(1)])).toBeCloseTo(1.3, 10)
  })

  it('1 点伤害不因小于等于 1 被归零', () => {
    expect(shatterDamage(1, [])).toBe(1)
  })

  it('碎裂加成后溢出为无穷的伤害归零，而不是写出无穷', () => {
    expect(shatterDamage(Number.MAX_VALUE, [control(5)])).toBe(0)
  })
})
