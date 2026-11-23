import { describe, it, expect } from 'vitest'
import { accelerateToward } from '../shared/moveDynamics'
import { float } from './helpers/arbitraries'
import { forAll } from './helpers/forAll'
import { type Rng } from './helpers/rng'

const arb = (r: Rng) => ({
  cur: float(-500, 500)(r),
  target: float(-500, 500)(r),
  dt: float(0.001, 1)(r),
  accel: float(0.1, 300)(r),
  decel: float(0.1, 300)(r),
})

describe('accelerateToward fuzz 不变量', () => {
  it('单调逼近目标且不越过（无过冲）', () => {
    const res = forAll(arb, ({ cur, target, dt, accel, decel }) => {
      const v = accelerateToward(cur, target, dt, accel, decel)
      if (!Number.isFinite(v)) return false
      if (target > cur && !(v >= cur && v <= target)) return false
      if (target < cur && !(v <= cur && v >= target)) return false
      return true
    }, { seed: 61, runs: 600 })
    expect(res.ok, JSON.stringify(res.error)).toBe(true)
  })

  it('小步细分与大步在同速率下走到同一目标（线性段）', () => {
    const res = forAll(arb, ({ cur, target, dt, accel, decel }) => {
      const one = accelerateToward(cur, target, dt, accel, decel)
      const rate = target >= cur ? accel : decel
      // 只在「一步就能到位」的区间比较：两者都应精确等于 target。
      if (Math.abs(target - cur) > rate * dt) return true
      let v = cur
      for (let i = 0; i < 4; i++) v = accelerateToward(v, target, dt / 4, accel, decel)
      return one === target && v === target
    }, { seed: 62, runs: 400 })
    expect(res.ok, JSON.stringify(res.error)).toBe(true)
  })

  it('非有限当前值归零、非有限目标留在原地、非正速率瞬时到位', () => {
    expect(accelerateToward(NaN, 1, 1, 1, 1)).toBe(0)
    expect(accelerateToward(5, NaN, 1, 1, 1)).toBe(5)
    expect(accelerateToward(0, 10, 1, 0, 1)).toBe(10)
    expect(accelerateToward(10, 0, 1, 1, 0)).toBe(0)
  })
})
