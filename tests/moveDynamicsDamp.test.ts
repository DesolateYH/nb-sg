import { describe, expect, it } from 'vitest'
import { damp } from '../shared/moveDynamics'

describe('damp — 帧率无关指数平滑', () => {
  it('一帧大步与多帧小步收敛到同一处', () => {
    const big = damp(0, 100, 8, 0.1)
    let small = 0
    for (let i = 0; i < 10; i++) small = damp(small, 100, 8, 0.01)
    expect(big).toBeCloseTo(small, 6)
  })

  it('单调逼近目标，不越过', () => {
    let v = 0
    for (let i = 0; i < 20; i++) {
      const next = damp(v, 100, 8, 0.016)
      expect(next).toBeGreaterThanOrEqual(v)
      expect(next).toBeLessThanOrEqual(100)
      v = next
    }
    expect(v).toBeGreaterThan(90)
  })

  it('lambda=0 或负值时不动', () => {
    expect(damp(30, 100, 0, 0.1)).toBe(30)
    expect(damp(30, 100, -1, 0.1)).toBe(30)
  })

  it('dt=0 不动', () => {
    expect(damp(30, 100, 8, 0)).toBe(30)
  })

  it('极大有限两端不因减法溢出产出 NaN/Infinity（falsifier 场景）', () => {
    expect(Number.isFinite(damp(Number.MAX_VALUE, -Number.MAX_VALUE, 1000, 1))).toBe(true)
    expect(Number.isFinite(damp(Number.MAX_VALUE, -Number.MAX_VALUE, 0.001, 1))).toBe(true)
    expect(Number.isFinite(damp(-Number.MAX_VALUE, Number.MAX_VALUE, 0.001, 1))).toBe(true)
  })

  it('非有限输入退到当前值（或 0）', () => {
    expect(damp(30, NaN, 8, 0.1)).toBe(30)
    expect(damp(NaN, 100, 8, 0.1)).toBe(0)
    expect(damp(30, 100, NaN, 0.1)).toBe(30)
    expect(damp(30, 100, 8, NaN)).toBe(30)
  })
})
