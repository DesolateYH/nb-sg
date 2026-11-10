import { describe, it, expect, vi } from 'vitest'

/**
 * NPC 层 / 驿站层的贴图边界回归。
 *
 * `NpcLayer` / `WaystationLayer` 和 `Sprites.drawScenery` 同一套做法：把静态
 * 几何烤进一块 RenderTexture，画进贴图的东西超出尺寸就会被**直接裁掉**。
 * `tests/sprites.test.ts` 兜住了 drawScenery 的那批，但这两个层各有自己的一套
 * BOUNDS 常量，从来没被断言过——驿站的桩 + 幡就是在这里被裁掉一截的。
 *
 * 这里用 `vi.mock('phaser')` 给 `Geom.Point` / `Math.Vector2` 最小实现
 * （props.ts 里 `new Phaser.Geom.Point` 是运行时值，不 mock 就 import 不了），
 * 再用记录绘制指令的 Graphics 替身与记录贴图尺寸的 renderTexture 替身，
 * 断言每件元素的全部几何都落在自己的贴图边界内。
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

import { NpcLayer } from '../client/render/npc'
import { WaystationLayer } from '../client/render/waystation'
import { NPCS } from '../shared/npc'
import { WAYSTATIONS } from '../shared/waystation'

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

interface Rt {
  x: number
  y: number
  w: number
  h: number
  calls: Call[]
}

/** 造一个只记录贴图尺寸与绘制指令的场景替身。 */
function stubScene(rts: Rt[]) {
  return {
    add: {
      graphics: () => makePad(),
      renderTexture: (x: number, y: number, w: number, h: number) => {
        const rt = {
          x, y, w, h,
          setOrigin: () => rt,
          setDepth: () => rt,
          // 在这一刻快照 pad 的指令表，否则会被下一件 clear 掉
          draw: (pad: RecPad) => { rts.push({ x, y, w, h, calls: [...pad.calls] }); return rt },
          destroy: () => {},
        }
        return rt
      },
      text: () => {
        const t = {
          setOrigin: () => t,
          setDepth: () => t,
          setVisible: () => t,
          setAlpha: () => t,
          setText: () => t,
          setPosition: () => t,
          setColor: () => t,
        }
        return t
      },
    },
  }
}

function assertInside(rts: Rt[], label: string): void {
  let checked = 0
  const bad: string[] = []
  for (const rt of rts) {
    for (const call of rt.calls) {
      const e = extents(call)
      if (!e) continue
      checked++
      const out = e.x0 < rt.x - 0.001 || e.y0 < rt.y - 0.001
        || e.x1 > rt.x + rt.w + 0.001 || e.y1 > rt.y + rt.h + 0.001
      if (out) {
        bad.push(`${call.name} ${JSON.stringify(e)} outside rt `
          + `${JSON.stringify({ x: rt.x, y: rt.y, w: rt.w, h: rt.h })}`)
      }
    }
  }
  expect(checked, `${label}: 一条绘制指令都没检查到`).toBeGreaterThan(0)
  if (bad.length) throw new Error(`\n${[...new Set(bad)].slice(0, 20).join('\n')}`)
}

describe('NpcLayer 贴图边界', () => {
  it('三位 NPC 的几何都落在自己的 RenderTexture 边界内', () => {
    const rts: Rt[] = []
    new NpcLayer(stubScene(rts) as never)
    expect(rts.length, `NPCS 有 ${NPCS.length} 位`).toBe(NPCS.length)
    assertInside(rts, 'NpcLayer')
  })
})

describe('WaystationLayer 贴图边界', () => {
  it('九座驿站的桩 + 幡都落在自己的 RenderTexture 边界内', () => {
    const rts: Rt[] = []
    new WaystationLayer(stubScene(rts) as never)
    expect(rts.length, `WAYSTATIONS 有 ${WAYSTATIONS.length} 座`).toBe(WAYSTATIONS.length)
    assertInside(rts, 'WaystationLayer')
  })
})

describe('WaystationLayer 形态', () => {
  /**
   * 九座驿站的拴马桩要有各自的随机形态。
   *
   * 原来每座都 `makeRng(0x51ed270b)`——同一个种子重置九次，等于九座一模一样。
   * 拴马桩的随机是 props.hitchingPost 专门做的（绳往哪边垂、垂多远、桩多高），
   * 共用一个种子把这些随机全废了。绳圈是驿站贴图里唯一的 strokeEllipse，
   * 它的 x 相对 def.x 的偏移就是形态指纹。
   */
  it('绳圈偏移至少有两种 —— 共用一个种子等于九座长得一模一样', () => {
    const rts: Rt[] = []
    new WaystationLayer(stubScene(rts) as never)
    expect(rts.length).toBe(WAYSTATIONS.length)
    const prints = rts.map((rt, i) => {
      const coil = rt.calls.find((c) => c.name === 'strokeEllipse')
      expect(coil, `第 ${i} 座（${WAYSTATIONS[i].id}）没有绳圈`).toBeDefined()
      const [x] = coil!.args as number[]
      return Math.round((x - WAYSTATIONS[i].x) * 100) / 100
    })
    expect(new Set(prints).size, `九座绳圈偏移一样：${prints.join(', ')}`).toBeGreaterThan(1)
  })

  it('同一座驿站每次构建都长得一样 —— 静态地标不能每局换样子', () => {
    const build = (): string[] => {
      const rts: Rt[] = []
      new WaystationLayer(stubScene(rts) as never)
      return rts.map((rt, i) => JSON.stringify(
        rt.calls.map((c) => [c.name, ...c.args].map((a) => typeof a === 'number'
          ? Math.round(a * 100) / 100 : a)),
      ))
    }
    expect(build()).toEqual(build())
  })
})
