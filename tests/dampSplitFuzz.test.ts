import { describe, it, expect } from 'vitest'
import { damp } from '../shared/moveDynamics'
import { float } from './helpers/arbitraries'
import { checkEquivalent } from './helpers/differential'
import { mulberry32 } from './helpers/rng'

const scenario = (r: ReturnType<typeof mulberry32>) => ({
  cur: float(-1000, 1000)(r),
  target: float(-1000, 1000)(r),
  lambda: float(0.1, 8)(r),
  T: float(0.01, 1)(r),
})

describe('damp 帧率无关性对拍', () => {
  it('一大步与 N 小步收敛到同一处（浮点容差）', () => {
    const r = checkEquivalent(scenario,
      ({ cur, target, lambda, T }) => damp(cur, target, lambda, T),
      ({ cur, target, lambda, T }) => {
        let v = cur
        const N = 8
        for (let i = 0; i < N; i++) v = damp(v, target, lambda, T / N)
        return v
      },
      { seed: 17, runs: 500, eq: (a, b) => Math.abs(a - b) <= 1e-6 * Math.max(1, Math.abs(a), Math.abs(b)) })
    expect(r.ok, JSON.stringify(r.error)).toBe(true)
  })

  it('非有限输入退到当前值/0，不把 NaN 放出去', () => {
    expect(damp(NaN, 1, 1, 1)).toBe(0)
    expect(damp(5, NaN, 1, 1)).toBe(5)
    expect(damp(5, 10, 0, 1)).toBe(5)
    expect(Number.isFinite(damp(1, 2, 3, 4))).toBe(true)
  })
})
