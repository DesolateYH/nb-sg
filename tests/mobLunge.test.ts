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

import { MOB_LUNGE_PX, mobLungeOf } from '../client/render/mobStage'
import { drawMob, type Pose } from '../client/render/Actors'

/**
 * 怪的挥击进度此前只算出来、却没有任何形体消费它 —— 画面上出招和待机一样。
 * 这里把 swing 变成一个沿朝向的前扑位移，并钉住 drawMob 真的用了它。
 * 位移/抬升是 demo 自创的表现参数，不改碰撞半径与命中。
 */
describe('mobLungeOf —— 挥击进度变成身体前扑', () => {
  it('只有 attack 才前扑，峰值位移与抬升最大', () => {
    expect(mobLungeOf(1, 'attack')).toEqual({
      forward: MOB_LUNGE_PX, rise: 2,
    })
    expect(mobLungeOf(0, 'attack')).toEqual({ forward: 0, rise: 0 })
  })

  it('待机/跑/起手/死亡都不前扑，挥击不串到别的动作', () => {
    for (const anim of ['idle', 'run', 'cast', 'dead'] as const) {
      expect(mobLungeOf(1, anim)).toEqual({ forward: 0, rise: 0 })
    }
  })

  it('swing 夹到 0..1，非有限值当 0 —— 不把 NaN 写进几何', () => {
    expect(mobLungeOf(2, 'attack').forward).toBe(MOB_LUNGE_PX)
    expect(mobLungeOf(-3, 'attack').forward).toBe(0)
    for (const s of [NaN, Infinity, -Infinity]) {
      expect(mobLungeOf(s, 'attack')).toEqual({ forward: 0, rise: 0 })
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

function pose(swing: number): Pose {
  return {
    sx: 100, sy: 200, facing: 0, anim: 'attack', t: 1.234,
    run: 0, swing, flash: 0, dead: false,
  }
}

describe('drawMob 接线', () => {
  it('swing 从 0 到 1 时整只怪沿朝向（facing=0）前移 MOB_LUNGE_PX', () => {
    const a = recorder()
    drawMob(a.g, 'marten', 0xb85c33, pose(0))
    const b = recorder()
    drawMob(b.g, 'marten', 0xb85c33, pose(1))
    const ax = a.calls.find((c) => c.name === 'fillEllipse')!.args[0] as number
    const bx = b.calls.find((c) => c.name === 'fillEllipse')!.args[0] as number
    expect(bx - ax).toBeCloseTo(MOB_LUNGE_PX, 6)
  })

  it('非 attack 即使 swing=1 也不位移', () => {
    const a = recorder()
    drawMob(a.g, 'boar', 0xa8503c, { ...pose(0), anim: 'run' })
    const b = recorder()
    drawMob(b.g, 'boar', 0xa8503c, { ...pose(1), anim: 'run' })
    const ax = a.calls.find((c) => c.name === 'fillEllipse')!.args[0] as number
    const bx = b.calls.find((c) => c.name === 'fillEllipse')!.args[0] as number
    expect(bx).toBe(ax)
  })
})
