import { describe, it, expect, vi } from 'vitest'

/**
 * 渲染核心的几何回归审计。
 *
 * `Actors.ts` / `Effects.ts` 按值导入 Phaser，过去无法在 node 单测里导入，
 * 这两个文件长期只有代码审查。这里用 `vi.mock('phaser')` 提供
 * `Geom.Point` / `Math.Vector2` 的最小实现，再用一个记录绘制指令的
 * Graphics 替身，把「画什么」的几何不变量钉住：
 *
 *   - ActorAnim 的 run/swing 永远在 0..1，落地左右脚交替；
 *   - drawPlayer / drawMob 对全部职业、怪种、朝向、动作、闪白只产生有限几何；
 *   - drawProjectile 对全部弹丸与相位只产生有限几何；
 *   - drawCastTelegraphs 的地面 AoE 预警圈就是 clampToRange 的落点与 spec.radius;
 *   - drawSlamTelegraph 的收缩环半径等于 radius × left / total。
 *
 * 本轮是审计 / 测试强化，未修改产品代码。
 */
vi.mock('phaser', () => {
  class Point {
    x: number
    y: number
    constructor(x = 0, y = 0) { this.x = x; this.y = y }
  }
  class Vector2 {
    x: number
    y: number
    constructor(x = 0, y = 0) { this.x = x; this.y = y }
  }
  const Phaser = { Geom: { Point }, Math: { Vector2 } }
  return { default: Phaser, Geom: { Point }, Math: { Vector2 } }
})

import {
  ActorAnim, drawMob, drawPlayer, type MobShape, type Pose,
} from '../client/render/Actors'
import {
  drawCastTelegraphs, drawProjectile, drawSlamTelegraph, groundAoeLanding,
  type CasterPose,
} from '../client/render/Effects'
import { CLASSES, moveOf } from '../shared/classes'
import { MOBS } from '../shared/mobs'
import { screenY, Y_SCALE } from '../client/render/project'
import type { ClassId, ProjKind } from '../shared/types'

interface Call {
  name: string
  args: unknown[]
}

interface RecPad {
  calls: Call[]
  clear: () => void
  destroy: () => void
  fillStyle: (...a: unknown[]) => void
  lineStyle: (...a: unknown[]) => void
  fillRect: (...a: number[]) => void
  fillEllipse: (...a: number[]) => void
  fillCircle: (...a: number[]) => void
  fillTriangle: (...a: number[]) => void
  fillPoints: (...a: unknown[]) => void
  strokePoints: (...a: unknown[]) => void
  strokeEllipse: (...a: number[]) => void
  strokeCircle: (...a: number[]) => void
  strokeRect: (...a: number[]) => void
  lineBetween: (...a: number[]) => void
  beginPath: () => void
  moveTo: (...a: number[]) => void
  lineTo: (...a: number[]) => void
  strokePath: () => void
  slice: (...a: number[]) => void
  fillPath: () => void
  arc: (...a: number[]) => void
}

function makePad(): RecPad {
  const calls: Call[] = []
  const rec = (name: string) => (...args: unknown[]) => { calls.push({ name, args }) }
  return {
    calls,
    clear: () => { calls.length = 0 },
    destroy: () => {},
    fillStyle: rec('fillStyle'),
    lineStyle: rec('lineStyle'),
    fillRect: rec('fillRect'),
    fillEllipse: rec('fillEllipse'),
    fillCircle: rec('fillCircle'),
    fillTriangle: rec('fillTriangle'),
    fillPoints: rec('fillPoints'),
    strokePoints: rec('strokePoints'),
    strokeEllipse: rec('strokeEllipse'),
    strokeCircle: rec('strokeCircle'),
    strokeRect: rec('strokeRect'),
    lineBetween: rec('lineBetween'),
    beginPath: () => {},
    moveTo: rec('moveTo'),
    lineTo: rec('lineTo'),
    strokePath: () => {},
    slice: rec('slice'),
    fillPath: () => {},
    arc: rec('arc'),
  }
}

/** 把一条绘制指令覆盖的几何范围算出来（屏幕坐标）。 */
function extents(call: Call): { x0: number; y0: number; x1: number; y1: number } | null {
  const a = call.args
  const nums = (arr: unknown[]): number[] => {
    const out: number[] = []
    for (const p of arr) {
      if (Array.isArray(p)) {
        for (const q of p) {
          if (q && typeof q === 'object' && 'x' in q && 'y' in q) {
            out.push((q as { x: number }).x, (q as { y: number }).y)
          } else if (typeof q === 'number') out.push(q)
        }
      } else if (typeof p === 'number') out.push(p)
    }
    return out
  }
  switch (call.name) {
    case 'fillRect':
    case 'strokeRect': {
      const [x, y, w, h] = a as number[]
      return { x0: x, y0: y, x1: x + w, y1: y + h }
    }
    case 'fillEllipse':
    case 'strokeEllipse': {
      const [x, y, w, h] = a as number[]
      return { x0: x - w / 2, y0: y - h / 2, x1: x + w / 2, y1: y + h / 2 }
    }
    case 'fillCircle':
    case 'strokeCircle': {
      const [x, y, r] = a as number[]
      return { x0: x - r, y0: y - r, x1: x + r, y1: y + r }
    }
    case 'fillTriangle': {
      const n = nums(a)
      const xs = n.filter((_, i) => i % 2 === 0)
      const ys = n.filter((_, i) => i % 2 === 1)
      return { x0: Math.min(...xs), y0: Math.min(...ys), x1: Math.max(...xs), y1: Math.max(...ys) }
    }
    case 'fillPoints':
    case 'strokePoints': {
      const n = nums(a)
      const xs = n.filter((_, i) => i % 2 === 0)
      const ys = n.filter((_, i) => i % 2 === 1)
      if (xs.length === 0) return null
      return { x0: Math.min(...xs), y0: Math.min(...ys), x1: Math.max(...xs), y1: Math.max(...ys) }
    }
    case 'lineBetween': {
      const [x0, y0, x1, y1] = a as number[]
      return {
        x0: Math.min(x0, x1), y0: Math.min(y0, y1),
        x1: Math.max(x0, x1), y1: Math.max(y0, y1),
      }
    }
    default:
      return null
  }
}

function assertFinite(calls: Call[], label: string): void {
  for (const call of calls) {
    const e = extents(call)
    if (!e) continue
    for (const [k, v] of Object.entries(e)) {
      if (!Number.isFinite(v)) throw new Error(`${label}: ${call.name}.${k} = ${v}`)
    }
  }
}

const CLASSES_ALL = Object.keys(CLASSES) as ClassId[]
const SHAPES = Object.keys(MOBS) as MobShape[]
const ANIMS = ['idle', 'run', 'jump', 'attack', 'cast', 'dead'] as const
const FACINGS = [0, Math.PI / 4, Math.PI / 2, Math.PI, -Math.PI / 2, 2.4]

function pose(anim: Pose['anim'], flash: number): Pose {
  return { sx: 100, sy: 200, facing: 0.7, anim, t: 1.234, run: 0.7, swing: 0.4, flash, dead: anim === 'dead' }
}

describe('ActorAnim', () => {
  it('run 收敛到 1、停跑后衰减回 0', () => {
    const a = new ActorAnim('audit')
    let s = a.sample(0, 16, 'run')
    for (let i = 0; i < 200; i++) s = a.sample(i * 16, 16, 'run')
    expect(s.run).toBeCloseTo(1, 6)
    for (let i = 0; i < 400; i++) s = a.sample(4000 + i * 16, 16, 'idle')
    expect(s.run).toBeCloseTo(0, 6)
  })

  it('swing 在一次挥击内先升后降，始终落在 0..1', () => {
    const a = new ActorAnim('audit')
    a.strike(0)
    let max = 0
    // 1ms 步进才能正好采到 u=0.28 的峰值（SWING_MS=300、SWING_RISE=0.28）
    for (let i = 0; i <= 300; i++) {
      const s = a.sample(i, 1, 'attack')
      max = Math.max(max, s.swing)
      expect(s.swing).toBeGreaterThanOrEqual(0)
      expect(s.swing).toBeLessThanOrEqual(1)
    }
    expect(max).toBeCloseTo(1, 6)
  })

  it('跑动中落地左右脚交替', () => {
    const a = new ActorAnim('audit')
    const feet: number[] = []
    for (let i = 0; i < 400; i++) {
      const s = a.sample(i * 16, 16, 'run')
      if (s.footfall) feet.push(s.foot)
    }
    expect(feet.length).toBeGreaterThan(4)
    for (let i = 1; i < feet.length; i++) expect(feet[i]).not.toBe(feet[i - 1])
  })

  it('非有限 dt/时间戳不会把 run 永久毒成 NaN', () => {
    const a = new ActorAnim('audit')
    let s = a.sample(0, NaN, 'run')
    expect(Number.isFinite(s.run)).toBe(true)
    // 一帧坏 dt 之后，后续正常帧仍要从该状态收敛回 1，而不是永远 NaN
    for (let i = 0; i < 200; i++) s = a.sample(i * 16, 16, 'run')
    expect(s.run).toBeCloseTo(1, 6)
    const b = new ActorAnim('audit')
    const t = b.sample(NaN, 16, 'run')
    expect(Number.isFinite(t.t)).toBe(true)
  })
})

describe('drawPlayer / drawMob 几何', () => {
  it('全部职业 × 朝向 × 动作 × 闪白只产生有限几何', () => {
    for (const cls of CLASSES_ALL) {
      for (const facing of FACINGS) {
        for (const anim of ANIMS) {
          for (const flash of [0, 0.5, 1]) {
            const p = pose(anim, flash)
            p.facing = facing
            const pad = makePad()
            drawPlayer(pad as never, cls, p)
            assertFinite(pad.calls, `drawPlayer ${cls} ${facing} ${anim}`)
          }
        }
      }
    }
  })

  it('全部怪种 × 朝向 × 动作 × 闪白只产生有限几何', () => {
    for (const shape of SHAPES) {
      for (const facing of FACINGS) {
        for (const anim of ANIMS) {
          for (const flash of [0, 0.5, 1]) {
            const p = pose(anim, flash)
            p.facing = facing
            const pad = makePad()
            drawMob(pad as never, shape, 0x6aa83c, p)
            assertFinite(pad.calls, `drawMob ${shape} ${facing} ${anim}`)
          }
        }
      }
    }
  })

  it('非有限朝向不产出 NaN 几何', () => {
    for (const facing of [NaN, Infinity, -Infinity]) {
      const p = pose('idle', 0)
      p.facing = facing
      const pad = makePad()
      drawPlayer(pad as never, CLASSES_ALL[0], p)
      assertFinite(pad.calls, `drawPlayer facing=${facing}`)
    }
  })
})

describe('drawProjectile 几何', () => {
  it('全部弹丸 × 相位只产生有限几何', () => {
    const kinds: ProjKind[] = ['chiyanxi', 'lingming', 'baiyujian', 'shuipu', 'hanbing', 'jinshe', 'xuanfeng']
    for (const kind of kinds) {
      for (let ph = 0; ph < 20; ph++) {
        const pad = makePad()
        drawProjectile(pad as never, kind, ph * 0.37)
        assertFinite(pad.calls, `drawProjectile ${kind} ${ph}`)
      }
    }
  })
})

describe('drawCastTelegraphs 几何', () => {
  const poses: CasterPose[] = [
    { cls: 'yinyangshi', slot: 1, x: 100, y: 200, facing: 0.5, progress: 0.5, tx: 150, ty: 250 },
    { cls: 'yinyangshi', slot: 1, x: 100, y: 200, facing: 0.5, progress: null },
    { cls: 'youxia', slot: -1, x: 100, y: 200, facing: 0.5, progress: null },
    { cls: 'huanling', slot: 0, x: 100, y: 200, facing: 0.5, progress: 0.9, tx: 300, ty: 300 },
  ]

  it('全部姿态只产生有限几何', () => {
    for (let t = 0; t < 5000; t += 137) {
      const pad = makePad()
      drawCastTelegraphs(pad as never, poses, t)
      assertFinite(pad.calls, `drawCastTelegraphs ${t}`)
    }
  })

  it('地面 AoE 预警圈就是 clampToRange 的落点与 spec.radius', () => {
    const pose = poses[0]
    const spec = moveOf(pose.cls, pose.slot)!.spec
    expect(spec.kind).toBe('ground_aoe')
    const range = (spec as { range: number }).range
    const radius = (spec as { radius: number }).radius
    const land = groundAoeLanding(pose, range)

    const pad = makePad()
    drawCastTelegraphs(pad as never, [pose], 1000)
    const ellipses = pad.calls.filter((c) => c.name === 'fillEllipse' || c.name === 'strokeEllipse')
    const match = ellipses.filter((c) => {
      const [x, y, w, h] = c.args as number[]
      return Math.abs(x - land.x) < 1e-6 && Math.abs(y - screenY(land.y)) < 1e-6
        && Math.abs(w - radius * 2) < 1e-6 && Math.abs(h - radius * 2 * Y_SCALE) < 1e-6
    })
    // 一圈填充 + 一圈描边，正好是判定框本身
    expect(match.length).toBe(2)
  })
})

describe('drawSlamTelegraph 几何', () => {
  it('收缩环半径等于 radius × left / total', () => {
    const radius = 130
    for (const total of [1.1, 2]) {
      for (let left = 0.05; left <= total; left += 0.1) {
        const pad = makePad()
        drawSlamTelegraph(pad as never, 100, 200, radius, left, total, 1234)
        assertFinite(pad.calls, `drawSlamTelegraph ${left}/${total}`)
        const k = Math.max(0, Math.min(1, left / total))
        const rr = radius * k
        const rings = pad.calls.filter((c) => c.name === 'strokeEllipse')
        const match = rings.find((c) => {
          const [x, y, w, h] = c.args as number[]
          return Math.abs(x - 100) < 1e-6 && Math.abs(y - screenY(200)) < 1e-6
            && Math.abs(w - rr * 2) < 1e-6 && Math.abs(h - rr * 2 * Y_SCALE) < 1e-6
        })
        expect(match, `left=${left} total=${total}`).toBeDefined()
      }
    }
  })
})
