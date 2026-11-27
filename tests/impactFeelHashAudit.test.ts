import { describe, it, expect } from 'vitest'
import {
  hash01, damagePopDrift, hitSparkAngles, slamChunks, safeDriftSeed,
} from '../client/render/impactFeel'

/**
 * 不变量审计：hash01 是飘散效果的唯一散列入口，必须自己守住 [0,1) 契约，
 * 不能依赖「调用方恰好都记得用安全版」——那正是前三轮逐个消费者补漏的根因。
 */
const EXTREME_SEEDS = [1e308, -1e308, Number.MAX_VALUE, -Number.MAX_VALUE, 1.383e307]

describe('impactFeel 散列不变量审计', () => {
  it('导出的 hash01 对极端有限种子仍落在 [0,1)，坏种子给中性 0.5', () => {
    for (const seed of EXTREME_SEEDS) {
      const v = hash01(seed)
      expect(Number.isFinite(v)).toBe(true)
      expect(v).toBeGreaterThanOrEqual(0)
      expect(v).toBeLessThan(1)
      expect(hash01(seed)).toBe(v)
    }
    expect(hash01(Number.NaN)).toBe(0.5)
    expect(hash01(Number.POSITIVE_INFINITY)).toBe(0.5)
  })

  it('三个散列消费者在同一极端种子网格上都不产出 NaN', () => {
    for (const seed of EXTREME_SEEDS) {
      expect(Number.isFinite(damagePopDrift(seed))).toBe(true)
      for (const a of hitSparkAngles(9, seed)) expect(Number.isFinite(a)).toBe(true)
      for (const p of slamChunks(14, 130, seed)) {
        expect(Number.isFinite(p.dx)).toBe(true)
        expect(Number.isFinite(p.dy)).toBe(true)
      }
    }
  })

  it('amount*131 溢出路径的种子也守同一契约', () => {
    for (const amount of [1e308, Number.MAX_VALUE]) {
      const seed = safeDriftSeed(amount, 7)
      expect(Number.isFinite(seed)).toBe(true)
      expect(Number.isFinite(hash01(seed))).toBe(true)
      expect(Number.isFinite(damagePopDrift(seed))).toBe(true)
    }
  })
})
