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
 * 每只怪的眨眼 / 呼吸相位必须由稳定 seed 决定。
 * 旧写法 seed = floor((t % 1) * 997)，t 每秒涨 1，seed 每秒跳 997 次 ——
 * 眨眼周期被打碎成高频抖动。
 */
import { ActorAnim } from '../client/render/Actors'
import { mobSeed } from '../client/render/mobSeed'
import { blinkOpen } from '../client/render/blink'

describe('mobSeed', () => {
  it('同一相位永远得到同一 seed', () => {
    for (const p of [0, 0.1234, 1.5, 3.999]) expect(mobSeed(p)).toBe(mobSeed(p))
    expect(mobSeed(1.25)).not.toBe(mobSeed(2.75))
  })

  it('坏相位退成 0，不产出 NaN', () => {
    expect(mobSeed(NaN)).toBe(0)
    expect(mobSeed(Infinity)).toBe(0)
    expect(mobSeed(-Infinity)).toBe(0)
  })
})

describe('ActorAnim 稳定相位', () => {
  it('同一实体的 seed 跨帧不变', () => {
    const a = new ActorAnim('marten-7')
    const first = a.sample(1000, 16, 'idle')
    expect(Number.isFinite(first.seed)).toBe(true)
    for (const now of [1016, 1100, 2000, 9000]) {
      expect(a.sample(now, 16, 'run').seed).toBe(first.seed)
    }
  })

  it('不同实体得到不同 seed', () => {
    const a = new ActorAnim('marten-7').sample(1000, 16, 'idle')
    const b = new ActorAnim('marten-8').sample(1000, 16, 'idle')
    expect(b.seed).not.toBe(a.seed)
  })

  it('用稳定 seed 时眨眼开合是低频的，不是每帧乱跳', () => {
    const seed = mobSeed(new ActorAnim('marten-7').sample(0, 16, 'idle').seed)
    let transitions = 0
    let last = blinkOpen(0, seed) < 0.2
    for (let t = 10; t <= 5010; t += 10) {
      const closed = blinkOpen(t / 1000, seed) < 0.2
      if (closed !== last) transitions++
      last = closed
    }
    // 5 秒内开合往返不应超过 6 次（周期最短 2.6s，采样 10ms）
    expect(transitions).toBeLessThanOrEqual(6)
  })
})
