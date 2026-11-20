import { describe, it, expect } from 'vitest'
import { swayLean } from '../client/render/foliage'

describe('swayLean — 叶高分数处的摆动量（demo 自创幅度）', () => {
  it('根部永远不动，叶尖才摆得最多', () => {
    for (const t of [0, 0.3, 1.7, 9.4]) {
      expect(swayLean(t, 0, 1, 1, 10, 0)).toBe(0)
      expect(Math.abs(swayLean(t, 0, 1, 1, 10, 1)))
        .toBeGreaterThanOrEqual(Math.abs(swayLean(t, 0, 1, 1, 10, 0.5)))
    }
  })

  it('沿叶高单调弯下去 —— 中段必须夹在根与尖之间，否则叶片会折回去', () => {
    let prev = 0
    for (let f = 0; f <= 1.0001; f += 0.05) {
      const v = Math.abs(swayLean(1.3, 0.7, 1, 1, 10, f))
      expect(v).toBeGreaterThanOrEqual(prev - 1e-9)
      prev = v
    }
  })

  it('幅度和叶高、风强、物种软硬成正比', () => {
    const base = Math.abs(swayLean(1.3, 0.7, 1, 1, 10, 1))
    expect(Math.abs(swayLean(1.3, 0.7, 1, 1, 20, 1))).toBeCloseTo(base * 2, 6)
    expect(Math.abs(swayLean(1.3, 0.7, 1.4, 1, 10, 1))).toBeCloseTo(base * 1.4, 6)
    expect(Math.abs(swayLean(1.3, 0.7, 1, 1.5, 10, 1))).toBeCloseTo(base * 1.5, 6)
  })

  it('双频摆动 —— 单个正弦是可数节拍，一眼看出是程序生成的', () => {
    // 若只有 sin(1.9t+ph) 一个周期 P=2π/1.9，t 与 t+P 必相同；
    // 掺了 0.7 那一路后，任一单周期上都不严格相等
    const P = (2 * Math.PI) / 1.9
    let same = 0
    for (let t = 0; t < 20; t += 0.37) {
      if (Math.abs(swayLean(t, 0, 1, 1, 10, 1)
        - swayLean(t + P, 0, 1, 1, 10, 1)) < 1e-9) same++
    }
    expect(same).toBeLessThan(3)
  })

  it('偏移有界 —— 再大的阵风也不能把草吹趴到地面外', () => {
    for (const t of [0, 1, 2, 3, 5, 8, 13]) {
      const v = Math.abs(swayLean(t, 2, 1.5, 2, 100, 1))
      expect(v).toBeLessThanOrEqual(1.5 * 2 * 100 * 0.42 + 1e-9)
    }
  })

  it('非有限输入退化成 0 —— 一条 NaN 坐标会让整撮草静默消失', () => {
    expect(swayLean(NaN, 0, 1, 1, 10, 1)).toBe(0)
    expect(swayLean(1, NaN, 1, 1, 10, 1)).toBe(0)
    expect(swayLean(1, 0, Infinity, 1, 10, 1)).toBe(0)
    expect(swayLean(1, 0, 1, NaN, 10, 1)).toBe(0)
    expect(swayLean(1, 0, 1, 1, Infinity, 1)).toBe(0)
    expect(swayLean(1, 0, 1, 1, 10, NaN)).toBe(0)
  })

  it('负叶高与负风强不改变摆动方向到反向 —— 这些输入本不该出现', () => {
    expect(swayLean(1, 0, -1, 1, 10, 1)).toBe(0)
    expect(swayLean(1, 0, 1, 1, -10, 1)).toBe(0)
  })
})
