import { describe, it, expect, vi } from 'vitest'

vi.mock('phaser', () => {
  class Point {
    x: number
    y: number
    constructor(x = 0, y = 0) { this.x = x; this.y = y }
  }
  const Phaser = { Geom: { Point }, Math: { Vector2: Point } }
  return { default: Phaser, Geom: { Point }, Math: { Vector2: Point } }
})

/**
 * 高攻速下的挥击重入。每次 cast 事件都把 swingStart 归零的话，
 * 招式还没伸出去就被下一次重置，武器一直在起手那一小段抖。
 */
import { ActorAnim } from '../client/render/Actors'
import { shouldRestartStrike, SWING_MS, SWING_RISE } from '../client/render/swing'

describe('shouldRestartStrike', () => {
  it('起手阶段的重入被抑制，过峰之后允许', () => {
    expect(shouldRestartStrike(50, 0, SWING_MS, SWING_RISE)).toBe(false)
    expect(shouldRestartStrike(100, 0, SWING_MS, SWING_RISE)).toBe(true)
    expect(shouldRestartStrike(SWING_MS, 0, SWING_MS, SWING_RISE)).toBe(true)
  })

  it('首击与坏时间戳不会卡住出招', () => {
    expect(shouldRestartStrike(1000, -Infinity, SWING_MS, SWING_RISE)).toBe(true)
    expect(shouldRestartStrike(NaN, 0, SWING_MS, SWING_RISE)).toBe(false)
    expect(shouldRestartStrike(100, NaN, SWING_MS, SWING_RISE)).toBe(true)
  })
})

describe('ActorAnim 高频出招', () => {
  it('每 50ms 一次出招，武器仍能达到挥击峰值', () => {
    const a = new ActorAnim('fast')
    let max = 0
    for (let s = 0; s <= 600; s += 50) {
      a.strike(s)
      for (let d = 0; d < 50; d++) {
        max = Math.max(max, a.sample(s + d, 16, 'attack').swing)
      }
    }
    expect(max).toBeGreaterThan(0.95)
  })

  it('低频出招仍然每次都完整挥击', () => {
    const a = new ActorAnim('slow')
    for (const start of [0, 500, 1000]) {
      a.strike(start)
      let peak = 0
      for (let d = 0; d <= SWING_MS; d++) {
        peak = Math.max(peak, a.sample(start + d, 16, 'attack').swing)
      }
      expect(peak).toBeCloseTo(1, 6)
    }
  })
})
