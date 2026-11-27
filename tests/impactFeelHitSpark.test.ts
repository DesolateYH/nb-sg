import { describe, it, expect } from 'vitest'
import { hitSparkAngles, HIT_SPARK_JITTER } from '../client/render/impactFeel'

/**
 * 命中火花的射线角。原来每条线是 `(i/n)*2π + Math.random()*0.5`：
 * 同一发打中在不同机器上朝向不同，而且测试无法断言「射线确实均分了一圈」。
 * 改成按种子确定式抖动后，基础角度仍均分，抖动量仍落在原来的 0..0.5 区间。
 */
describe('hitSparkAngles', () => {
  it('轻击 6 条、重击 9 条；同种子逐值确定', () => {
    expect(hitSparkAngles(6, 3)).toHaveLength(6)
    expect(hitSparkAngles(9, 3)).toHaveLength(9)
    expect(hitSparkAngles(9, 3)).toEqual(hitSparkAngles(9, 3))
  })

  it('每条角 = 均分基准 + [0, 抖动上限) 的偏移，且依次递增', () => {
    expect(HIT_SPARK_JITTER).toBe(0.5)
    const n = 9
    const angles = hitSparkAngles(n, 11)
    for (let i = 0; i < n; i++) {
      const base = (i / n) * Math.PI * 2
      expect(angles[i]).toBeGreaterThanOrEqual(base)
      expect(angles[i]).toBeLessThan(base + HIT_SPARK_JITTER)
    }
    for (let i = 1; i < n; i++) expect(angles[i]).toBeGreaterThan(angles[i - 1])
  })

  it('不同种子抖动不同（连打时不会看出是同一张图）', () => {
    expect(hitSparkAngles(9, 1)).not.toEqual(hitSparkAngles(9, 2))
  })

  it('非有限参数返回空数组', () => {
    expect(hitSparkAngles(0, 1)).toEqual([])
    expect(hitSparkAngles(Number.NaN, 1)).toEqual([])
    expect(hitSparkAngles(6, Number.NaN)).toEqual([])
    expect(hitSparkAngles(Number.POSITIVE_INFINITY, 1)).toEqual([])
  })

  it('极大有限种子不会让射线角变成 NaN，仍落在抖动区间', () => {
    for (const seed of [1e308, -1e308, Number.MAX_VALUE]) {
      const angles = hitSparkAngles(9, seed)
      expect(angles).toHaveLength(9)
      for (let i = 0; i < 9; i++) {
        expect(Number.isFinite(angles[i])).toBe(true)
        const base = (i / 9) * Math.PI * 2
        expect(angles[i]).toBeGreaterThanOrEqual(base)
        expect(angles[i]).toBeLessThan(base + HIT_SPARK_JITTER)
      }
    }
  })
})
