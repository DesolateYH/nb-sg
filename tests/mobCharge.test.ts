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

import { chargePoseOf, MOB_CHARGE_CROUCH_PX } from '../client/render/mobStage'
import { SLAM_WINDUP_S } from '../shared/mobs'
import { drawMob, type Pose } from '../client/render/Actors'

/**
 * 精英重击起手此前只有地上的红圈在收，怪的身体毫无表示 —— 蓄力的
 * 「看得出」只靠一个附加图形。这里从 windup 现算出身体的下蹲与抖动，
 * 让威胁在怪自己身上也读得出来。数值全是 demo 自创的表现参数。
 */
describe('chargePoseOf —— 精英起手的身体姿态', () => {
  it('没起手时完全不动，起手越深蹲得越低', () => {
    expect(chargePoseOf(0, SLAM_WINDUP_S, 1000)).toEqual({
      charge: 0, crouch: 0, tremor: 0,
    })
    const half = chargePoseOf(SLAM_WINDUP_S / 2, SLAM_WINDUP_S, 1000)
    expect(half.charge).toBeCloseTo(0.5, 6)
    expect(half.crouch).toBeCloseTo(MOB_CHARGE_CROUCH_PX / 2, 6)
    const full = chargePoseOf(SLAM_WINDUP_S, SLAM_WINDUP_S, 1000)
    expect(full.charge).toBe(1)
    expect(full.crouch).toBe(MOB_CHARGE_CROUCH_PX)
  })

  it('抖动随相位变化，但幅度受 charge 限制', () => {
    const a = chargePoseOf(SLAM_WINDUP_S, SLAM_WINDUP_S, 0)
    const b = chargePoseOf(SLAM_WINDUP_S, SLAM_WINDUP_S, 200)
    expect(a.tremor).not.toBe(b.tremor)
    for (const t of [0, 37, 200, 9999]) {
      const p = chargePoseOf(SLAM_WINDUP_S, SLAM_WINDUP_S, t)
      expect(Math.abs(p.tremor)).toBeLessThanOrEqual(2)
    }
  })

  it('坏 windup / total / time 不产出 NaN，也不放大到无穷', () => {
    for (const w of [NaN, Infinity, -Infinity, -1]) {
      const p = chargePoseOf(w, SLAM_WINDUP_S, 1000)
      expect(p).toEqual({ charge: 0, crouch: 0, tremor: 0 })
    }
    for (const total of [NaN, Infinity, 0, -1]) {
      const p = chargePoseOf(0.5, total, NaN)
      expect(Number.isFinite(p.charge)).toBe(true)
      expect(Number.isFinite(p.crouch)).toBe(true)
      expect(Number.isFinite(p.tremor)).toBe(true)
    }
    expect(chargePoseOf(2, SLAM_WINDUP_S, 1000).charge).toBe(1)
  })
})

function recorder() {
  const calls: { name: string; args: unknown[] }[] = []
  const g = new Proxy({}, {
    get: (_t, name) => (...args: unknown[]) => { calls.push({ name: String(name), args }) },
  }) as never
  return { g, calls }
}
function pose(over: Partial<Pose> = {}): Pose {
  return {
    sx: 100, sy: 200, facing: 0, anim: 'cast', t: 1.234,
    run: 0, swing: 0, flash: 0, dead: false, ...over,
  }
}

describe('drawMob 接线', () => {
  it('起手的下蹲真的把身体往下画，抖动真的把身体往旁边画', () => {
    const base = recorder()
    drawMob(base.g, 'marten', 0xb85c33, pose())
    const moved = recorder()
    drawMob(moved.g, 'marten', 0xb85c33, pose({ crouch: 5, tremor: 3, anim: 'cast' }))
    const b = base.calls.find((c) => c.name === 'fillEllipse')!.args as number[]
    const m = moved.calls.find((c) => c.name === 'fillEllipse')!.args as number[]
    expect(m[0] - b[0]).toBeCloseTo(3, 6)
    expect(m[1] - b[1]).toBeCloseTo(5, 6)
  })
})
