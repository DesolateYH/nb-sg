import { describe, expect, it } from 'vitest'
import { damageRange, rollDamage } from '../shared/damageVariance'

describe('damageVariance 变异硬化', () => {
  it('基准恰为 1 时区间为 1–1，不能被当成非法返回 0', () => {
    expect(damageRange(1)).toEqual({ min: 1, max: 1 })
  })

  it('基准恰为 1 时按 roll 取值仍为 1（边界含 1）', () => {
    expect(rollDamage(1, 0.5)).toBe(1)
  })

  it('乘法溢出为无穷的伤害归零，而不是写出 Infinity', () => {
    expect(rollDamage(Number.MAX_VALUE, 1)).toBe(0)
  })
})
