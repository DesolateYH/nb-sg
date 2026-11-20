import { describe, it, expect } from 'vitest'
import {
  HEAVY_HIT_AMOUNT, heavyHitOf, damageShakeFor,
} from '../client/render/impactFeel'

/**
 * 打击感：屏幕震动强度的纯数据层。
 *
 * 原来 GameScene 里只有二值（重击 150ms/0.006，轻击 90ms/0.003）——
 * 一记 300 点的爆发和一记 25 点的技能震得一模一样，读不出「打得多实」。
 * 这里把阈值与强度抽成纯函数，<= 阈值的既有手感逐值不变，只在重击之上分级。
 */
describe('heavyHitOf', () => {
  it('阈值来自常量，恰好等于算重击', () => {
    expect(HEAVY_HIT_AMOUNT).toBe(25)
    expect(heavyHitOf(HEAVY_HIT_AMOUNT)).toBe(true)
    expect(heavyHitOf(HEAVY_HIT_AMOUNT - 0.01)).toBe(false)
  })

  it('与旧的 `amount >= 25` 逐值同义：NaN 假、+Infinity 真、-Infinity 假', () => {
    expect(heavyHitOf(Number.NaN)).toBe(false)
    expect(heavyHitOf(Number.POSITIVE_INFINITY)).toBe(true)
    expect(heavyHitOf(Number.NEGATIVE_INFINITY)).toBe(false)
  })
})

describe('damageShakeFor', () => {
  it('轻击与阈值处的重击逐值保持旧手感', () => {
    expect(damageShakeFor(12)).toEqual({ durationMs: 90, intensity: 0.003 })
    expect(damageShakeFor(HEAVY_HIT_AMOUNT)).toEqual({ durationMs: 150, intensity: 0.006 })
  })

  it('重击以上随时长/强度分级，且有上限', () => {
    const mid = damageShakeFor(75)
    const high = damageShakeFor(125)
    const capped = damageShakeFor(1000)
    expect(mid.durationMs).toBeGreaterThan(150)
    expect(mid.durationMs).toBeLessThan(high.durationMs)
    expect(mid.intensity).toBeGreaterThan(0.006)
    // 到上限后不再增长，避免一个暴击把镜头晃成晕动症
    expect(high).toEqual(capped)
    // +Infinity 也是重击，走同一条封顶分支，不是退化成轻震
    expect(damageShakeFor(Number.POSITIVE_INFINITY)).toEqual(capped)
  })

  it('NaN 伤害退化为轻震（与旧比较式同义）', () => {
    expect(damageShakeFor(Number.NaN)).toEqual({ durationMs: 90, intensity: 0.003 })
  })
})
