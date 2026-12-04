import { describe, it, expect, vi, afterEach } from 'vitest'
import { distExceeds } from '../shared/distGate'

afterEach(() => vi.restoreAllMocks())

/** 直接比较的参考实现：旧代码的写法 */
const naive = (dx: number, dy: number, r: number) => Math.hypot(dx, dy) > r

// 确定性伪随机（mulberry32），失败时用同一种子可原样重放
function rng(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (s + 0x6d2b79f5) >>> 0
    let t = s
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const EDGE = [
  0, -0, 5e-324, 1e-300, 0.5, -0.5, 1, 4, 5, 32, 60, 900,
  1e154, 1e200, 1e308, -1e308, Infinity, -Infinity, NaN,
]
const RADII = [0, 1e-300, 1, 32, 60, 1e308, Infinity, NaN]

describe('distExceeds 与直接比较 Math.hypot > r 逐值一致', () => {
  it('边界值两两组合', () => {
    for (const dx of EDGE) {
      for (const dy of EDGE) {
        for (const r of RADII) {
          expect(distExceeds(dx, dy, r)).toBe(naive(dx, dy, r))
        }
      }
    }
  })

  it('随机幅值的 2 万组', () => {
    const next = rng(20251204)
    for (let i = 0; i < 20000; i++) {
      const mag = 10 ** Math.floor(next() * 40 - 20)
      const dx = (next() * 2 - 1) * mag
      const dy = (next() * 2 - 1) * mag
      const r = next() * mag * 2
      expect(distExceeds(dx, dy, r)).toBe(naive(dx, dy, r))
    }
  })

  it('轴向已超出时不开方', () => {
    const spy = vi.spyOn(Math, 'hypot')
    expect(distExceeds(900, 0, 60)).toBe(true)
    expect(spy).not.toHaveBeenCalled()
  })

  it('两轴都在范围内时仍开方比较', () => {
    const spy = vi.spyOn(Math, 'hypot')
    expect(distExceeds(3, 4, 5)).toBe(false)
    expect(spy).toHaveBeenCalledTimes(1)
  })
})
