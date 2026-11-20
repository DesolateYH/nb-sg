import { describe, it, expect } from 'vitest'

/**
 * 跑↔停混合的缓动。demo 自创表现参数，不改服务端移速或寻路。
 */
import { approach, SETTLE_EPS } from '../client/render/easing'

const TAU = 130

describe('approach', () => {
  it('帧率无关：两帧 50ms 与一帧 100ms 到达同一位置', () => {
    const two = approach(approach(0, 1, 50, TAU), 1, 50, TAU)
    const one = approach(0, 1, 100, TAU)
    expect(two).toBeCloseTo(one, 2)
  })

  it('永远不会过冲目标', () => {
    let v = 0
    for (let i = 0; i < 1000; i++) {
      v = approach(v, 1, 16, TAU)
      expect(v).toBeLessThanOrEqual(1)
      expect(v).toBeGreaterThanOrEqual(0)
    }
    expect(v).toBe(1)
  })

  it('接近目标后归位，不留残余抖动', () => {
    expect(approach(0.9995, 1, 16, TAU)).toBe(1)
    expect(approach(SETTLE_EPS / 2, 0, 16, TAU)).toBe(0)
  })

  it('dt<=0 不动；非有限输入不会产出 NaN', () => {
    expect(approach(0.4, 1, 0, TAU)).toBe(0.4)
    expect(approach(0.4, 1, -5, TAU)).toBe(0.4)
    for (const dt of [NaN, Infinity, -Infinity]) {
      expect(Number.isFinite(approach(0.4, 1, dt, TAU))).toBe(true)
    }
    for (const tau of [0, -1, NaN, Infinity]) {
      expect(Number.isFinite(approach(0.4, 1, 16, tau))).toBe(true)
    }
    expect(Number.isFinite(approach(NaN, 1, 16, TAU))).toBe(true)
  })

  it('单调收敛：每一帧都不会往反方向走', () => {
    let v = 0
    let prev = -1
    for (let i = 0; i < 200; i++) {
      v = approach(v, 1, 16, TAU)
      expect(v).toBeGreaterThanOrEqual(prev)
      prev = v
    }
  })
})
