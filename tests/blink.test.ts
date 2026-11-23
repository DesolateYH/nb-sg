import { describe, it, expect } from 'vitest'
import { blinkOpen, breathe } from '../client/render/blink'

describe('blinkOpen', () => {
  it('落在 0..1', () => {
    for (let t = 0; t < 60; t += 0.011) {
      const v = blinkOpen(t, 3)
      expect(v).toBeGreaterThanOrEqual(0)
      expect(v).toBeLessThanOrEqual(1)
    }
  })

  it('绝大部分时间是全开 —— 眨眼是瞬间的事，不是持续的动作', () => {
    let open = 0
    let total = 0
    for (let t = 0; t < 120; t += 0.01) {
      total++
      if (blinkOpen(t, 3) === 1) open++
    }
    expect(open / total).toBeGreaterThan(0.9)
  })

  it('会真的闭到底 —— 只闭一半读起来像在犯困', () => {
    let min = 1
    for (let t = 0; t < 30; t += 0.002) min = Math.min(min, blinkOpen(t, 3))
    expect(min).toBeLessThan(0.02)
  })

  it('是连续的 —— 跳变会让眼睛闪一帧黑', () => {
    let maxJump = 0
    let prev = blinkOpen(0, 5)
    for (let t = 0.004; t < 30; t += 0.004) {
      const cur = blinkOpen(t, 5)
      maxJump = Math.max(maxJump, Math.abs(cur - prev))
      prev = cur
    }
    expect(maxJump).toBeLessThan(0.2)
  })

  it('不同 seed 不同步 —— 一屏怪一起眨眼一眼就看出是程序', () => {
    // 找每个 seed 第一次闭到 0.2 以下的时刻，两两应当不同
    const firstBlink = (seed: number): number => {
      for (let t = 0; t < 20; t += 0.01) if (blinkOpen(t, seed) < 0.2) return t
      return -1
    }
    const ts = [1, 2, 3, 4, 5, 6, 7, 8].map(firstBlink)
    for (const t of ts) expect(t).toBeGreaterThanOrEqual(0)
    expect(new Set(ts.map((t) => Math.round(t * 10))).size).toBeGreaterThan(5)
  })

  it('周期在 2.6..5.2 秒之间 —— 太快像抽搐，太慢等于没眨', () => {
    for (const seed of [0, 1, 7, 42, 999]) {
      const hits: number[] = []
      for (let t = 0; t < 40; t += 0.005) {
        if (blinkOpen(t, seed) < 0.05) {
          if (!hits.length || t - hits[hits.length - 1] > 0.5) hits.push(t)
        }
      }
      expect(hits.length).toBeGreaterThan(1)
      const gap = hits[1] - hits[0]
      expect(gap).toBeGreaterThan(2.4)
      expect(gap).toBeLessThan(5.4)
    }
  })

  it('负的 t 也不崩 —— 时钟相位可能是负的', () => {
    expect(Number.isFinite(blinkOpen(-3.7, 5))).toBe(true)
    expect(blinkOpen(-3.7, 5)).toBeGreaterThanOrEqual(0)
  })

  it('非有限的 seed/t 仍落在 0..1，不返回 NaN 开合度', () => {
    for (const [t, seed] of [[0, NaN], [0, Infinity], [NaN, 5], [Infinity, 5]] as const) {
      const v = blinkOpen(t, seed)
      expect(Number.isFinite(v), `t=${t} seed=${seed}`).toBe(true)
      expect(v, `t=${t} seed=${seed}`).toBeGreaterThanOrEqual(0)
      expect(v, `t=${t} seed=${seed}`).toBeLessThanOrEqual(1)
    }
  })
})

describe('breathe', () => {
  it('落在 -1..1', () => {
    for (let t = 0; t < 40; t += 0.017) {
      const v = breathe(t, 4)
      expect(v).toBeGreaterThanOrEqual(-1)
      expect(v).toBeLessThanOrEqual(1)
    }
  })

  it('不同 seed 相位不同 —— 否则一屏怪像在合唱', () => {
    const at0 = [1, 2, 3, 4, 5].map((s) => Math.round(breathe(0, s) * 100))
    expect(new Set(at0).size).toBeGreaterThan(3)
  })

  it('周期约 2.4 秒（0.42Hz）—— 小型动物比人快一点', () => {
    const period = 1 / 0.42
    for (const seed of [1, 9]) {
      expect(breathe(period, seed)).toBeCloseTo(breathe(0, seed), 6)
    }
  })

  it('非有限的 t/seed 仍落在 -1..1，不返回 NaN 起伏', () => {
    for (const [t, seed] of [[0, NaN], [0, Infinity], [NaN, 5], [Infinity, 5]] as const) {
      const v = breathe(t, seed)
      expect(Number.isFinite(v), `t=${t} seed=${seed}`).toBe(true)
      expect(v, `t=${t} seed=${seed}`).toBeGreaterThanOrEqual(-1)
      expect(v, `t=${t} seed=${seed}`).toBeLessThanOrEqual(1)
    }
  })
})
