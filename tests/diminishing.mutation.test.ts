import { describe, expect, it } from 'vitest'
import { repeatDamage, repeatMultiplier } from '../shared/diminishing'

describe('diminishing 变异硬化', () => {
  it('小数次数向下取整：2.5 次按 2 次算（不进位成 3 次）', () => {
    expect(repeatMultiplier(2.5)).toBeCloseTo(0.85, 10)
  })

  it('无穷次数是脏输入，按 1 次处理，倍率为 1 而不是下限', () => {
    expect(repeatMultiplier(Number.POSITIVE_INFINITY)).toBe(1)
  })

  it('1 点伤害在首次命中时仍然是 1，不被当成「无意义」归零', () => {
    expect(repeatDamage(1, 1)).toBe(1)
  })

  it('溢出为无穷的伤害归零，而不是把 Infinity 写出去', () => {
    expect(repeatDamage(Number.MAX_VALUE, 1)).toBe(0)
  })
})
