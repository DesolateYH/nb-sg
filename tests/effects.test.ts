import { describe, it, expect, vi } from 'vitest'

/**
 * 职业风味层两道「地面深度」特效的高度回归。
 *
 * `Effects.classFlourish` 原来统一用 `sy = screenY(y, FX_LIFT)`（FX_LIFT=24）
 * 作为风味层高度。但其中的地裂（豪杰）与焦痕（阴阳士）自己声明的是
 * `DEPTH_FX_GROUND`——深度是地面、位置却抬高 24px，画面上就是浮在人腰上。
 *
 * 这里用 `vi.mock('phaser')` 与场景替身调用真实 `playCastEffect`，
 * 断言这两道效果的 y 等于落点的地面投影。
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

import { playCastEffect } from '../client/render/Effects'
import { screenY } from '../client/render/project'

interface Ellipse {
  x: number
  y: number
  w: number
  h: number
}

interface Gfx {
  x: number
  y: number
  depth: number
}

interface SceneStub {
  ellipses: Ellipse[]
  gfx: Gfx[]
  add: unknown
  tweens: unknown
  time: unknown
  data: unknown
}

function makeScene(): SceneStub {
  const stub: SceneStub = { ellipses: [], gfx: [] }
  const chain = () => {
    const o: Record<string, unknown> = {}
    for (const m of ['setDepth', 'setScale', 'setPosition', 'setRotation', 'setAlpha',
      'setVisible', 'setActive', 'setFillStyle', 'setStrokeStyle', 'setOrigin', 'setColor',
      'setText', 'setStyle', 'setShadow']) {
      o[m] = () => o
    }
    for (const m of ['fillStyle', 'lineStyle', 'fillTriangle', 'fillPoints', 'lineBetween',
      'moveTo', 'lineTo', 'fillCircle', 'fillEllipse', 'strokeEllipse', 'fillRect',
      'strokeRect', 'strokeCircle', 'slice', 'arc']) {
      o[m] = () => {}
    }
    o.beginPath = () => {}
    o.strokePath = () => {}
    o.fillPath = () => {}
    o.clear = () => {}
    o.destroy = () => {}
    return o
  }
  const scene = {
    ellipses: stub.ellipses,
    gfx: stub.gfx,
    add: {
      ellipse: (x: number, y: number, w: number, h: number) => {
        stub.ellipses.push({ x, y, w, h })
        return chain()
      },
      circle: () => chain(),
      graphics: () => {
        const rec = { x: 0, y: 0, depth: 0 }
        stub.gfx.push(rec)
        const o = chain()
        o.setPosition = (x: number, y: number) => { rec.x = x; rec.y = y; return o }
        o.setDepth = (d: number) => { rec.depth = d; return o }
        return o
      },
      text: () => chain(),
    },
    tweens: { add: () => ({}), killTweensOf: () => {} },
    time: { delayedCall: (_ms: number, fn: () => void) => { fn(); return 0 } },
    data: { get: () => 0, set: () => {} },
  }
  return scene
}

describe('classFlourish 地面效果', () => {
  it('阴阳士狂炎涌的焦痕落在地面，不抬高 FX_LIFT', () => {
    const scene = makeScene()
    playCastEffect(scene as never, {
      cls: 'yinyangshi', slot: 1, x: 500, y: 500, facing: 0.3, tx: 500, ty: 500,
    })
    // 焦痕是那个 26px 宽的椭圆
    const scorch = scene.ellipses.find((e) => Math.abs(e.w - 26) < 0.001)
    expect(scorch).toBeDefined()
    expect(scorch!.y).toBeCloseTo(screenY(500), 6)
  })

  it('豪杰斧击的地裂落在地面，不抬高 FX_LIFT', () => {
    const scene = makeScene()
    playCastEffect(scene as never, {
      cls: 'haojie', slot: 0, x: 500, y: 500, facing: 0,
    })
    // 地裂是声明了地面深度（-5）的那块 Graphics；落点是射程端点 (560, 500)
    const crack = scene.gfx.find((g) => g.depth === -5)
    expect(crack).toBeDefined()
    expect(crack!.x).toBeCloseTo(560, 6)
    expect(crack!.y).toBeCloseTo(screenY(500), 6)
  })
})
