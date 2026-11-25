import { describe, it, expect } from 'vitest'
import { pavingStones } from '../client/render/pavingScatter'
import { pavingRadiusAt } from '../client/render/pavingCurve'

function seeded(seed: number): () => number {
  let s = seed >>> 0
  return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296 }
}

describe('pavingStones 石缝撒点与地面渲染接线', () => {
  it('逐颗按固定 rng 消耗顺序产出有限点，与旧内联公式逐位一致', () => {
    const values = [0.1, 0.9, 0.25, 0.7, 0.4, 0.05, 0.8, 0.33]
    let i = 0
    const rng = () => values[i++]
    const stones = pavingStones(2, rng, 100, 200)
    expect(stones).toHaveLength(2)
    expect(i).toBe(8)
    const a0 = values[0] * Math.PI * 2
    const rr0 = Math.sqrt(values[1]) * pavingRadiusAt(a0) * 0.94
    expect(stones[0]).toEqual({
      x: 100 + Math.cos(a0) * rr0,
      y: 200 + Math.sin(a0) * rr0,
      w: 9 + values[2] * 10,
      alpha: 0.3 + values[3] * 0.25,
    })
    const a1 = values[4] * Math.PI * 2
    const rr1 = Math.sqrt(values[5]) * pavingRadiusAt(a1) * 0.94
    expect(stones[1].x).toBe(100 + Math.cos(a1) * rr1)
  })

  it('同种子确定，全部点落在铺石半径内且读数有界', () => {
    const a = pavingStones(110, seeded(7), 4800, 4800)
    const b = pavingStones(110, seeded(7), 4800, 4800)
    expect(a).toEqual(b)
    expect(a).toHaveLength(110)
    for (const s of a) {
      expect(Number.isFinite(s.x) && Number.isFinite(s.y)).toBe(true)
      expect(Math.hypot(s.x - 4800, s.y - 4800)).toBeLessThan(260)
      expect(s.w).toBeGreaterThanOrEqual(9)
      expect(s.w).toBeLessThan(19)
      expect(s.alpha).toBeGreaterThanOrEqual(0.3)
      expect(s.alpha).toBeLessThan(0.55)
    }
  })

  it('坏数量 / 坏中心 / 坏 rng 一律返回空，不抛错', () => {
    for (const bad of [NaN, -1, 0, 1.5, 1001, Infinity]) {
      expect(pavingStones(bad, seeded(1), 1, 2)).toEqual([])
    }
    expect(pavingStones(5, seeded(1), NaN, 2)).toEqual([])
    expect(pavingStones(5, seeded(1), 1, Infinity)).toEqual([])
    expect(pavingStones(5, null as any, 1, 2)).toEqual([])
  })

  it('零颗是合法空批，不消耗 rng', () => {
    let calls = 0
    expect(pavingStones(0, () => { calls++; return 0.5 }, 1, 2)).toEqual([])
    expect(calls).toBe(0)
  })
})
