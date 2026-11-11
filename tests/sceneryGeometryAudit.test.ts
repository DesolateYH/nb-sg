import { describe, it, expect, vi } from 'vitest'

/**
 * 场景几何回归审计：所有「画出来才知道对不对」的纯绘制函数。
 *
 * 这一层（道具 / 村舍 / 断墙 / 界碑 / 竹丛 / 采集点）只有零散的纯函数测试，
 * 绘制本身长期靠代码审查。这里用记录绘制指令的 Graphics 替身跑真实的绘制
 * 函数，把两件能在 node 里断言的事一次钉住：
 *
 *   1. **只产生有限几何**——NaN / Infinity 坐标会让整个物件静默消失，
 *      而画面上是「少了一个东西」，没有任何报错；
 *   2. **同一 seed 画两次逐条相同**——场景每次打开必须长得一模一样，
 *      这是 props.ts 开头三条硬规矩的第二条。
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
  armyTent, watchTower, stoneLantern, hitchingPost, deadTree, brokenStele,
  well, strawStack, antlerFence, merchantStall, noticeBoard, smithForge,
  type PropFn,
} from '../client/render/props'
import { drawHouse, type Rect } from '../client/render/house'
import { drawRuinWall } from '../client/render/ruinwall'
import { drawBambooClump } from '../client/render/bamboo'
import { drawSteles } from '../client/render/steles'
import { drawGatherNodes } from '../client/render/gatherNodes'
import { BAJUN_EAST, ringAt, type Obstacle } from '../shared/map'
import { GATHER_NODES } from '../shared/gather'
import { steleSites } from '../client/render/steles'

interface Call { name: string; args: unknown[] }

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
    fillPath: rec('fillPath'),
    arc: rec('arc'),
  }
}

function makeRng(seed: number): () => number {
  let s = seed >>> 0
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0
    return s / 4294967296
  }
}

/** 一条指令里所有数字参数都必须是有限的 */
function assertFinite(calls: Call[], label: string): void {
  for (const c of calls) {
    for (const a of c.args) {
      if (typeof a === 'number') {
        expect(Number.isFinite(a), `${label}: ${c.name} 参数 ${a}`).toBe(true)
      } else if (Array.isArray(a)) {
        for (const p of a) {
          if (p && typeof p === 'object' && 'x' in p && 'y' in p) {
            const pt = p as { x: number; y: number }
            expect(Number.isFinite(pt.x) && Number.isFinite(pt.y),
              `${label}: ${c.name} 点 ${JSON.stringify(pt)}`).toBe(true)
          }
        }
      }
    }
  }
}

/** 同一 seed 画两次，指令逐条相同 */
function assertDeterministic(draw: (pad: RecPad, rng: () => number) => void, label: string): void {
  const a = makePad()
  const b = makePad()
  draw(a, makeRng(4093))
  draw(b, makeRng(4093))
  expect(b.calls, label).toEqual(a.calls)
}

const PROPS: [string, PropFn][] = [
  ['armyTent', armyTent],
  ['watchTower', watchTower],
  ['stoneLantern', stoneLantern],
  ['hitchingPost', hitchingPost],
  ['deadTree', deadTree],
  ['brokenStele', brokenStele],
  ['well', well],
  ['strawStack', strawStack],
  ['antlerFence', antlerFence],
  ['merchantStall', merchantStall],
  ['noticeBoard', noticeBoard],
  ['smithForge', smithForge],
]

describe('props.ts 道具绘制', () => {
  it('十二件道具在多种子下都只产生有限几何', () => {
    for (const [name, fn] of PROPS) {
      for (const seed of [1, 7, 4093, 20260824]) {
        const pad = makePad()
        fn(pad as never, 1000, 1000, makeRng(seed))
        assertFinite(pad.calls, `${name} seed=${seed}`)
        expect(pad.calls.length, `${name} 一条指令都没画`).toBeGreaterThan(0)
      }
    }
  })

  it('十二件道具同一 seed 画两次逐条相同 —— 场景每次打开必须一样', () => {
    for (const [name, fn] of PROPS) {
      assertDeterministic((pad, rng) => fn(pad as never, 1000, 1000, rng), name)
    }
  })
})

/** 内环的院落（排除 32×32 填角碎石） */
const HOUSES: Rect[] = BAJUN_EAST.obstacles
  .filter((o): o is Extract<Obstacle, { shape: 'rect' }> => o.shape === 'rect')
  .filter((o) => ringAt(o.x + o.w / 2, o.y + o.h / 2) === 'bamboo')
  .filter((o) => o.w > 50)
  .map((o) => ({ x: o.x, y: o.y, w: o.w, h: o.h }))

/** 非内环的矩形障碍（断墙），排除 32×32 填角碎石 */
const WALLS: Rect[] = BAJUN_EAST.obstacles
  .filter((o): o is Extract<Obstacle, { shape: 'rect' }> => o.shape === 'rect')
  .filter((o) => ringAt(o.x + o.w / 2, o.y + o.h / 2) !== 'bamboo')
  .filter((o) => o.w > 50)
  .map((o) => ({ x: o.x, y: o.y, w: o.w, h: o.h }))

describe('村舍 / 断墙绘制', () => {
  it('六间真实院子只产生有限几何，且同一 seed 逐条相同', () => {
    expect(HOUSES.length).toBe(6)
    for (const o of HOUSES) {
      for (const seed of [1, 4093]) {
        const pad = makePad()
        drawHouse(pad as never, o, 60, makeRng(seed))
        assertFinite(pad.calls, `drawHouse ${JSON.stringify(o)} seed=${seed}`)
      }
      assertDeterministic((pad, rng) => drawHouse(pad as never, o, 60, rng),
        `drawHouse ${JSON.stringify(o)}`)
    }
  })

  it('每堵真实断墙只产生有限几何，且同一 seed 逐条相同', () => {
    expect(WALLS.length).toBeGreaterThan(10)
    for (const o of WALLS) {
      for (const seed of [1, 4093]) {
        const pad = makePad()
        drawRuinWall(pad as never, o, 80, makeRng(seed))
        assertFinite(pad.calls, `drawRuinWall ${JSON.stringify(o)} seed=${seed}`)
      }
      assertDeterministic((pad, rng) => drawRuinWall(pad as never, o, 80, rng),
        `drawRuinWall ${JSON.stringify(o)}`)
    }
  })
})

describe('竹丛 / 界碑 / 采集点绘制', () => {
  it('竹丛只产生有限几何，且同一 seed 逐条相同', () => {
    for (const seed of [1, 4093, 77213]) {
      const pad = makePad()
      drawBambooClump(pad as never, 1000, 1000, 34, 60, makeRng(seed))
      assertFinite(pad.calls, `drawBambooClump seed=${seed}`)
    }
    assertDeterministic((pad, rng) => drawBambooClump(pad as never, 1000, 1000, 34, 60, rng),
      'drawBambooClump')
  })

  it('界碑只产生有限几何', () => {
    const rts: { x: number; y: number; w: number; h: number; calls: Call[] }[] = []
    const scene = {
      add: {
        graphics: () => makePad(),
        renderTexture: (x: number, y: number, w: number, h: number) => {
          const rt = {
            x, y, w, h,
            setOrigin: () => rt,
            setDepth: () => rt,
            draw: (pad: RecPad) => { rts.push({ x, y, w, h, calls: [...pad.calls] }); return rt },
            destroy: () => {},
          }
          return rt
        },
        text: () => {
          const t = {
            setOrigin: () => t, setDepth: () => t, setVisible: () => t, setAlpha: () => t,
            setText: () => t, setPosition: () => t, setColor: () => t,
          }
          return t
        },
      },
    }
    drawSteles(scene as never, BAJUN_EAST)
    expect(rts.length).toBe(steleSites(BAJUN_EAST).length)
    for (const rt of rts) assertFinite(rt.calls, 'drawSteles')
  })

  it('四十四处采集点（长着 / 收完）只产生有限几何', () => {
    for (const n of GATHER_NODES) {
      for (const ready of [true, false]) {
        const pad = makePad()
        drawGatherNodes(pad as never, ready ? new Set() : new Set([n.id]),
          n.x, n.y, () => true)
        assertFinite(pad.calls, `drawGatherNodes ${n.id} ready=${ready}`)
      }
    }
  })
})
