import { describe, it, expect } from 'vitest'
import { LEVEL_UP_RINGS, levelUpRing } from '../client/render/impactFeel'

/**
 * 升级金环的节奏。旧实现三道环错峰 110ms，但**升幅都是 58px**——
 * 动画结束时三层叠在同一个高度上，「一层层涨上来」读起来变成一摞圆环。
 * 这里把错峰/升幅做成纯数据：第一层逐值保留旧值，后面每层多升一点，
 * 三层结束时拉开高度，动作才真的有「往上长」的方向。
 */
describe('levelUpRing', () => {
  it('层数与首层参数沿用旧值', () => {
    expect(LEVEL_UP_RINGS).toBe(3)
    expect(levelUpRing(0)).toEqual({ delayMs: 0, riseY: 58, scale: 2.1, durationMs: 520 })
  })

  it('错峰延迟逐层递增，升幅也逐层递增（不再挤在同一高度）', () => {
    const a = levelUpRing(0)
    const b = levelUpRing(1)
    const c = levelUpRing(2)
    expect(b.delayMs - a.delayMs).toBe(110)
    expect(c.delayMs - b.delayMs).toBe(110)
    expect(b.riseY).toBeGreaterThan(a.riseY)
    expect(c.riseY).toBeGreaterThan(b.riseY)
    expect(a.riseY).toBeGreaterThan(0)
  })

  it('各层缩放/时长一致，只有错峰与升幅不同', () => {
    for (let i = 0; i < LEVEL_UP_RINGS; i++) {
      expect(levelUpRing(i).scale).toBe(2.1)
      expect(levelUpRing(i).durationMs).toBe(520)
    }
  })

  it('非有限层号退化为首层', () => {
    expect(levelUpRing(Number.NaN)).toEqual(levelUpRing(0))
    expect(levelUpRing(Number.POSITIVE_INFINITY)).toEqual(levelUpRing(0))
  })
})
