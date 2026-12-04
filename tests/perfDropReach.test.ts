import { describe, it, expect, vi, afterEach } from 'vitest'
import { anyDropInRange } from '../client/ui/pickupReach'

/**
 * 性能：HUD 每帧问一次「附近有没有掉落物可捡」。掉落全在轴向范围外时
 * 不必为每一件开方。计数断言：全部掉落都在轴向上够不着时，零次开方。
 */
afterEach(() => vi.restoreAllMocks())

/** 直接比较的参考实现：旧代码 canPick 的写法 */
const naive = (
  drops: readonly { x: number; y: number }[], px: number, py: number, r: number,
) => drops.some((d) => Math.hypot(d.x - px, d.y - py) <= r)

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

const EDGE = [0, -0, 1e-300, 1, 39.5, 40, 40.5, 900, 1e154, 1e308, -1e308, Infinity, -Infinity, NaN]
const RANGES = [-1, 0, 1, 40, 1e308, Infinity, NaN]

describe('anyDropInRange 的轴向早退', () => {
  it('掉落全在轴向范围外时不开方，且判否', () => {
    const drops = [{ x: 900, y: 0 }, { x: -900, y: 0 }, { x: 0, y: 900 }]
    const spy = vi.spyOn(Math, 'hypot')
    expect(anyDropInRange(drops, 0, 0, 40)).toBe(false)
    expect(spy).not.toHaveBeenCalled()
  })

  it('近处有掉落时判 true', () => {
    const drops = [{ x: 900, y: 0 }, { x: 10, y: 10 }]
    expect(anyDropInRange(drops, 0, 0, 40)).toBe(true)
  })

  it('空表判否', () => {
    expect(anyDropInRange([], 0, 0, 40)).toBe(false)
  })

  it('与 some(hypot <= r) 逐值一致：边界值组合', () => {
    const drops = EDGE.flatMap((x) => EDGE.map((y) => ({ x, y })))
    for (const px of [0, 1e308, -1e308, NaN]) {
      for (const py of [0, NaN, Infinity]) {
        for (const r of RANGES) {
          for (const d of drops) {
            expect(anyDropInRange([d], px, py, r)).toBe(naive([d], px, py, r))
          }
        }
      }
    }
  })

  it('与 some(hypot <= r) 逐值一致：随机 2000 组', () => {
    const next = rng(20251205)
    for (let i = 0; i < 2000; i++) {
      const mag = 10 ** Math.floor(next() * 12 - 2)
      const n = Math.floor(next() * 7)
      const drops = Array.from({ length: n }, () => ({
        x: (next() * 2 - 1) * mag, y: (next() * 2 - 1) * mag,
      }))
      const px = (next() * 2 - 1) * mag
      const py = (next() * 2 - 1) * mag
      const r = next() * mag
      expect(anyDropInRange(drops, px, py, r)).toBe(naive(drops, px, py, r))
    }
  })
})
