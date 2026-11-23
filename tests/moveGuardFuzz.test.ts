import { describe, it, expect } from 'vitest'
import { clampMoveVector, clampDt, finitePos } from '../shared/moveGuard'
import { float } from './helpers/arbitraries'
import { forAll } from './helpers/forAll'
import { mulberry32, type Rng } from './helpers/rng'

describe('moveGuard fuzz 不变量', () => {
  it('clampMoveVector 输出有限且模长不超过上限；短向量原样返回', () => {
    const arb = (r: Rng) => ({ dx: float(-1000, 1000)(r), dy: float(-1000, 1000)(r), max: float(0.1, 500)(r) })
    const res = forAll(arb, ({ dx, dy, max }) => {
      const v = clampMoveVector(dx, dy, max)
      if (!Number.isFinite(v.x) || !Number.isFinite(v.y)) return false
      if (Math.hypot(v.x, v.y) > max * (1 + 1e-9)) return false
      const len = Math.hypot(dx, dy)
      if (len <= max && (v.x !== dx || v.y !== dy)) return false
      return true
    }, { seed: 31, runs: 600 })
    expect(res.ok, JSON.stringify(res.error)).toBe(true)
  })

  it('clampMoveVector 非有限输入或非正上限返回零向量', () => {
    for (const [dx, dy, m] of [[NaN, 1, 5], [1, Infinity, 5], [1, 2, 0], [1, 2, -1]] as const) {
      expect(clampMoveVector(dx, dy, m)).toEqual({ x: 0, y: 0 })
    }
  })

  it('clampDt 落在 [0,maxDt]，非有限或非正上限返回 0', () => {
    const arb = (r: Rng) => ({ dt: float(-100, 100)(r), max: float(0.1, 200)(r) })
    const res = forAll(arb, ({ dt, max }) => {
      const v = clampDt(dt, max)
      return v >= 0 && v <= max
    }, { seed: 32, runs: 500 })
    expect(res.ok, JSON.stringify(res.error)).toBe(true)
    expect(clampDt(NaN)).toBe(0)
    expect(clampDt(5, 0)).toBe(0)
  })

  it('finitePos 只放有限数、坏 fallback 退原点、且返回副本', () => {
    const p = { x: 3, y: 4 }
    const out = finitePos(p)
    expect(out).toEqual(p)
    expect(out).not.toBe(p)
    expect(finitePos({ x: NaN, y: 2 }, { x: 7, y: 8 })).toEqual({ x: 7, y: 8 })
    expect(finitePos({ x: NaN, y: 2 }, { x: Infinity, y: 0 })).toEqual({ x: 0, y: 0 })
    expect(finitePos(null)).toEqual({ x: 0, y: 0 })
  })
})
