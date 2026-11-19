import { describe, it, expect } from 'vitest'
import { damageOf } from '../shared/classes'

describe('damageOf 的乘积溢出', () => {
  it('有限入参相乘溢出成 Infinity 时按 0 处理，不让非有限值进血量', () => {
    expect(Number.isFinite(Number.MAX_VALUE)).toBe(true)
    expect(damageOf(Number.MAX_VALUE, 2)).toBe(0)
    expect(damageOf(Number.MAX_VALUE, Number.MAX_VALUE)).toBe(0)
  })

  it('有限乘积照常取整，边界不受影响', () => {
    expect(damageOf(10, 1.5)).toBe(15)
    expect(damageOf(Number.MAX_VALUE, 0.5)).toBeGreaterThan(0)
    expect(Number.isFinite(damageOf(Number.MAX_VALUE, 0.5))).toBe(true)
  })

  it('原本的 NaN/负数守门不变', () => {
    expect(damageOf(Number.NaN, 2)).toBe(0)
    expect(damageOf(-1, 2)).toBe(0)
    expect(damageOf(10, -1)).toBe(0)
  })
})
