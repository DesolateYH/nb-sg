import { describe, it, expect } from 'vitest'
import { shadowLengthAt, shadowOffset } from '../client/render/light'
import { SUN_X, SHADOW_X } from '../client/render/light'

describe('shadowLengthAt — 影子长度随昼夜变化（demo 自创）', () => {
  it('正午是基准 1，黄昏最长，深夜最短 —— 斜射拉长，夜里只剩接触影', () => {
    expect(shadowLengthAt(0)).toBeCloseTo(1, 9)
    expect(shadowLengthAt(0.5)).toBeGreaterThan(1.2)
    expect(shadowLengthAt(0.84)).toBeLessThan(0.5)
  })

  it('首尾接得上，一圈走完不跳', () => {
    expect(shadowLengthAt(0)).toBeCloseTo(shadowLengthAt(1), 9)
    expect(shadowLengthAt(0.999)).toBeCloseTo(shadowLengthAt(0), 2)
  })

  it('全天落在 0.4..1.3，且连续（相邻帧不跳）', () => {
    let prev = shadowLengthAt(0)
    for (let t = 0.001; t <= 1; t += 0.001) {
      const v = shadowLengthAt(t)
      expect(v).toBeGreaterThanOrEqual(0.4 - 1e-9)
      expect(v).toBeLessThanOrEqual(1.3 + 1e-9)
      expect(Math.abs(v - prev)).toBeLessThan(0.05)
      prev = v
    }
  })

  it('t 超出 0..1 按天循环，负数也落在合法区间', () => {
    for (const t of [-1.2, -0.5, 1.3, 2.84]) {
      const v = shadowLengthAt(t)
      expect(v).toBeGreaterThanOrEqual(0.4 - 1e-9)
      expect(v).toBeLessThanOrEqual(1.3 + 1e-9)
      expect(Number.isFinite(v)).toBe(true)
    }
    expect(shadowLengthAt(1.5)).toBeCloseTo(shadowLengthAt(0.5), 9)
  })

  it('非有限时刻退化成正午，不把影子画到 NaN 处', () => {
    expect(shadowLengthAt(NaN)).toBe(1)
    expect(shadowLengthAt(Infinity)).toBe(1)
    expect(shadowLengthAt(-Infinity)).toBe(1)
  })
})

describe('shadowOffset 的可选时刻', () => {
  it('不传时刻与旧行为逐字相同', () => {
    expect(shadowOffset(60)).toEqual(shadowOffset(60, undefined))
  })

  it('夜里影子变短、黄昏变长，但方向仍然是光的反方向', () => {
    const noon = shadowOffset(60, 0)
    const night = shadowOffset(60, 0.84)
    const dusk = shadowOffset(60, 0.5)
    expect(night.dx).toBeLessThan(noon.dx)
    expect(dusk.dx).toBeGreaterThan(noon.dx)
    for (const off of [noon, night, dusk]) {
      expect(Math.sign(off.dx)).toBe(Math.sign(SHADOW_X))
      expect(off.dy).toBeGreaterThan(0)
    }
  })

  it('非有限高度与非有限时刻都退化成无影子', () => {
    expect(shadowOffset(NaN, 0)).toEqual({ dx: 0, dy: 0 })
    expect(shadowOffset(60, NaN)).toEqual(shadowOffset(60, 0))
  })
})
