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

import { hitReactionOf, MOB_HIT_LEAN_PX } from '../client/render/mobStage'
import { drawMob, type Pose } from '../client/render/Actors'

/**
 * 受击此前只有闪白：怪被打中时身体原地不动，只是变白一下。
 * 这里从闪白强度派生一个向后仰的位移 —— 闪白和硬直共用同一个
 * 「刚被打到」的时间窗，不必再往协议里加字段。数值 demo 自创。
 */
describe('hitReactionOf —— 受击后仰', () => {
  it('闪白为 0 时不动，峰值后仰最多', () => {
    expect(hitReactionOf(0)).toEqual({ lean: 0, lift: 0 })
    expect(hitReactionOf(1)).toEqual({ lean: MOB_HIT_LEAN_PX, lift: 2 })
    expect(hitReactionOf(0.5).lean).toBeCloseTo(MOB_HIT_LEAN_PX / 2, 6)
  })

  it('闪白夹到 0..1，非有限值当 0', () => {
    expect(hitReactionOf(2).lean).toBe(MOB_HIT_LEAN_PX)
    expect(hitReactionOf(-1).lean).toBe(0)
    for (const f of [NaN, Infinity, -Infinity]) {
      expect(hitReactionOf(f)).toEqual({ lean: 0, lift: 0 })
    }
  })
})

function recorder() {
  const calls: { name: string; args: unknown[] }[] = []
  const g = new Proxy({}, {
    get: (_t, name) => (...args: unknown[]) => { calls.push({ name: String(name), args }) },
  }) as never
  return { g, calls }
}
function pose(flash: number): Pose {
  return {
    sx: 100, sy: 200, facing: 0, anim: 'idle', t: 1.234,
    run: 0, swing: 0, flash, dead: false,
  }
}

describe('drawMob 接线', () => {
  it('facing=0 时被打中，身体沿反方向后退 MOB_HIT_LEAN_PX 并轻微抬起', () => {
    const a = recorder()
    drawMob(a.g, 'marten', 0xb85c33, pose(0))
    const b = recorder()
    drawMob(b.g, 'marten', 0xb85c33, pose(1))
    const ba = a.calls.find((c) => c.name === 'fillEllipse')!.args as number[]
    const bb = b.calls.find((c) => c.name === 'fillEllipse')!.args as number[]
    expect(bb[0] - ba[0]).toBeCloseTo(-MOB_HIT_LEAN_PX, 6)
    expect(bb[1] - ba[1]).toBeCloseTo(-2, 6)
  })
})
