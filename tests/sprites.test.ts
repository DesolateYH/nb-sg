import { describe, it, expect, vi } from 'vitest'

/**
 * 场景贴图的边界回归。
 *
 * `Sprites.drawScenery` 给每件有体积的场景元素烤一块 RenderTexture，贴图尺寸由
 * `obstacleBounds` / `propBounds` 算。画进贴图的东西一旦超出这个尺寸，就会被
 * RenderTexture 直接裁掉——而裁掉的正是屋脊、竹叶、鹿角栅的阴影边缘这类
 * 「多出来的一点」，静态贴图上完全看不出来，只有逐件比对几何才知道。
 *
 * 这里用 `vi.mock('phaser')` 给 `Geom.Point` / `Math.Vector2` 一个最小实现，
 * 让 Sprites.ts 能在 node 里导入；再用一个记录绘制指令的 Graphics 替身和
 * 一个记录贴图尺寸的 renderTexture 替身，断言每件元素的全部几何都落在自己的
 * 贴图边界内。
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

import { drawScenery } from '../client/render/Sprites'
import { BAJUN_EAST, blocked } from '../shared/map'
import { Y_SCALE } from '../client/render/project'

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

describe('drawScenery 贴图边界', () => {
  it('每件元素的几何都落在自己的 RenderTexture 边界内 —— 超框会被裁掉一截', () => {
    const rts: { x: number; y: number; w: number; h: number; calls: Call[] }[] = []
    const scene = {
      add: {
        graphics: () => makePad(),
        renderTexture: (x: number, y: number, w: number, h: number) => {
          const rt = {
            x, y, w, h,
            setOrigin: () => rt,
            setDepth: () => rt,
            // 关键：在这一刻快照 pad 的指令表，否则会被下一件元素 clear 掉
            draw: (pad: RecPad) => { rts.push({ x, y, w, h, calls: [...pad.calls] }); return rt },
            destroy: () => {},
          }
          return rt
        },
      },
    }
    const scenery = drawScenery(scene as never, BAJUN_EAST)
    expect(scenery.tall.length).toBe(rts.length)
    expect(rts.length).toBeGreaterThan(0)

    let checked = 0
    for (const rt of rts) {
      for (const call of rt.calls) {
        const e = extents(call)
        if (!e) continue
        checked++
        const bad = e.x0 < rt.x - 0.001 || e.y0 < rt.y - 0.001
          || e.x1 > rt.x + rt.w + 0.001 || e.y1 > rt.y + rt.h + 0.001
        if (bad) {
          throw new Error(
            `clipping: ${call.name} ${JSON.stringify(e)} outside rt `
            + `${JSON.stringify({ x: rt.x, y: rt.y, w: rt.w, h: rt.h })}`,
          )
        }
      }
    }
    expect(checked).toBeGreaterThan(0)
  })

  /**
   * 随机道具的摆放净空。
   *
   * `propItems` 用 `blocked(map, x, y, 26)` 判断落点是否落在障碍里，注释说
   * 「位置落在障碍里就丢掉（道具不参与碰撞，穿模只是难看）」。但最宽的道具
   * 鹿角栅阴影半径 66px、断碑倒板横向 65px，26px 的净空根本挡不住穿模。
   *
   * 这里从 `drawScenery` 产出的贴图反推每件道具的地面落点（道具贴图由
   * `propBounds` 生成：x−68、screenY(y)−130、136×172； Banner 是另一组
   * 自定义尺寸），断言落点离任何障碍都大于 66px。
   */
  it('随机道具的落点离任何障碍都大于最宽道具的半径（66px）', () => {
    const rts: { x: number; y: number; w: number; h: number }[] = []
    const scene = {
      add: {
        graphics: () => makePad(),
        renderTexture: (x: number, y: number, w: number, h: number) => {
          const rt = {
            x, y, w, h,
            setOrigin: () => rt,
            setDepth: () => rt,
            draw: () => rt,
            destroy: () => {},
          }
          rts.push({ x, y, w, h })
          return rt
        },
      },
    }
    drawScenery(scene as never, BAJUN_EAST)

    // propBounds 的框：x−68、screenY(y)−130、136×172。Banner 是 48×76。
    const rtsProps = rts.filter((r) => (r.w === 136 && r.h === 172) || (r.w === 48 && r.h === 76))
    expect(rtsProps.length).toBeGreaterThan(0)

    // 手指定的地标（井、石灯、马桩、草垛、望楼、断碑、双汉阙、两面蜀旗）是按
    // 场景构图手工摆的，净空更小甚至有意识地贴着障碍（旗插在屋顶上）。这条
    // 断言只管**随机摆放**的那批，所以先按坐标排除这些固定点位。
    const FIXED_SPOTS = new Set([
      '1148,1148', '1214,1118', '1118,1258', '1424,1136', '1508,2054', '1652,2238',
      '1432,2246', '1588,2252', '1084,1104', '1310,1348',
    ])

    const bad: string[] = []
    for (const p of rtsProps) {
      const isBanner = p.w === 48 && p.h === 76
      // 反推地面落点：x 中心；y 由框顶偏移算回世界坐标
      const wx = Math.round(p.x + p.w / 2)
      const wy = Math.round((p.y + (isBanner ? 120 : 130)) / Y_SCALE)
      if (FIXED_SPOTS.has(`${wx},${wy}`)) continue
      if (blocked(BAJUN_EAST, wx, wy, 66)) {
        bad.push(`道具落点 (${wx}, ${wy}) 距障碍不足 66px`)
      }
    }
    if (bad.length) throw new Error(`\n${[...new Set(bad)].slice(0, 20).join('\n')}`)
  })
})
