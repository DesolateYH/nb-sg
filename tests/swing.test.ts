import { describe, it, expect, vi } from 'vitest'

// node 环境没有 window：Actors.ts 顶层 import Phaser，用最小替身把它挡掉。
// 与 tests/renderGeometry.test.ts 同源。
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
 * 挥击时序的纯函数回归。
 *
 * `ActorAnim` 过去把「挥击进度」直接写进 sample() 里，而且 strike(NaN) 会把
 * swingStart 毒成 NaN：这一帧之后的挥击永久消失，直到下一次有效 strike。
 * 把曲线抽成纯函数后，坏输入在入口就被挡住，曲线本身也能单独钉住。
 *
 * demo 自创的表现参数：SWING_MS / SWING_RISE 取自 Actors.ts，不是官方数值。
 */
import { ActorAnim } from '../client/render/Actors'
import { SWING_MS, SWING_RISE, swingAt } from '../client/render/swing'

describe('swingAt', () => {
  it('起手为 0，在 rise 处到峰，收招为 0', () => {
    expect(swingAt(1000, 1000, SWING_MS, SWING_RISE)).toBe(0)
    expect(swingAt(1000 + SWING_MS * SWING_RISE, 1000, SWING_MS, SWING_RISE)).toBeCloseTo(1, 6)
    expect(swingAt(1000 + SWING_MS, 1000, SWING_MS, SWING_RISE)).toBe(0)
  })

  it('挥击区间外一律为 0', () => {
    expect(swingAt(999, 1000, SWING_MS, SWING_RISE)).toBe(0)
    expect(swingAt(1000 + SWING_MS + 1, 1000, SWING_MS, SWING_RISE)).toBe(0)
  })

  it('起手比收招短：峰值偏向起手一侧', () => {
    let peakAt = 0
    let peak = -1
    for (let i = 0; i <= SWING_MS; i++) {
      const s = swingAt(1000 + i, 1000, SWING_MS, SWING_RISE)
      if (s > peak) { peak = s; peakAt = i }
      expect(s).toBeGreaterThanOrEqual(0)
      expect(s).toBeLessThanOrEqual(1)
    }
    expect(peakAt).toBe(Math.round(SWING_MS * SWING_RISE))
  })

  it('非有限 now / start 返回 0，且不污染后续有效挥击', () => {
    expect(swingAt(NaN, 1000, SWING_MS, SWING_RISE)).toBe(0)
    expect(swingAt(1100, NaN, SWING_MS, SWING_RISE)).toBe(0)
    expect(swingAt(Infinity, 1000, SWING_MS, SWING_RISE)).toBe(0)
    // 坏帧之后，下一次正常出招仍要完整挥出来
    expect(swingAt(1100, 1000, SWING_MS, SWING_RISE)).toBeGreaterThan(0)
  })

  it('非有限 / 退化总时长与 rise 不会产出 NaN', () => {
    for (const total of [0, -1, NaN, Infinity]) {
      const s = swingAt(1100, 1000, total, SWING_RISE)
      expect(Number.isFinite(s)).toBe(true)
    }
    for (const rise of [0, 1, NaN, Infinity]) {
      const s = swingAt(1100, 1000, SWING_MS, rise)
      expect(Number.isFinite(s)).toBe(true)
      expect(s).toBeGreaterThanOrEqual(0)
      expect(s).toBeLessThanOrEqual(1)
    }
  })
})

describe('ActorAnim 与坏 strike', () => {
  it('strike(NaN) 不覆盖上一次有效出招', () => {
    const a = new ActorAnim('nan-strike')
    a.strike(1000)
    a.strike(NaN)
    const s = a.sample(1000 + SWING_MS * SWING_RISE, 16, 'attack')
    expect(s.swing).toBeCloseTo(1, 6)
  })

  it('strike(Infinity) 不覆盖上一次有效出招', () => {
    const a = new ActorAnim('inf-strike')
    a.strike(1000)
    a.strike(Infinity)
    const s = a.sample(1000 + SWING_MS * SWING_RISE, 16, 'attack')
    expect(s.swing).toBeCloseTo(1, 6)
  })
})
