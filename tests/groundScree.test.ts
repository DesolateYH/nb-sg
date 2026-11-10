import { describe, it, expect, vi } from 'vitest'

vi.mock('phaser', () => {
  class Point {
    x: number
    y: number
    constructor(x = 0, y = 0) { this.x = x; this.y = y }
  }
  const Phaser = { Geom: { Point } }
  return { default: Phaser, Geom: { Point } }
})

import { drawGroundDetail } from '../client/render/ground'
import { BAJUN_EAST, ringAt, ringRadiusAt } from '../shared/map'
import { CENTER_X, CENTER_Y, RING_OUTER } from '../shared/constants'
import { Y_SCALE } from '../client/render/project'

interface Call { name: string; args: unknown[] }

function makePad() {
  const calls: Call[] = []
  const rec = (name: string) => (...args: unknown[]) => { calls.push({ name, args }) }
  const pad = {
    calls,
    clear: () => { calls.length = 0 },
    fillStyle: rec('fillStyle'),
    lineStyle: rec('lineStyle'),
    fillRect: rec('fillRect'),
    fillEllipse: rec('fillEllipse'),
    fillCircle: rec('fillCircle'),
    fillTriangle: rec('fillTriangle'),
    fillPoints: rec('fillPoints'),
    strokePoints: rec('strokePoints'),
    strokeEllipse: rec('strokeEllipse'),
    lineBetween: rec('lineBetween'),
    setDepth: () => pad,
  }
  return pad
}

/** 人造碎料（碎砖 / 瓦片）的色号，来自 ground.ts 的 BRICK* 与 TILE* */
const MANMADE = new Set([0x9b9483, 0x5c574c, 0x7d5548, 0xa5735d])

/** 一条绘制指令覆盖的世界坐标点（屏幕 y 已除回 Y_SCALE） */
function worldPoints(call: Call): { x: number; y: number }[] {
  const a = call.args
  switch (call.name) {
    case 'fillRect':
    case 'strokeRect': {
      const [x, y, w, h] = a as number[]
      return [{ x: x + w / 2, y: (y + h / 2) / Y_SCALE }]
    }
    case 'fillEllipse':
    case 'strokeEllipse': {
      const [x, y] = a as number[]
      return [{ x, y: y / Y_SCALE }]
    }
    case 'fillCircle':
    case 'strokeCircle': {
      const [x, y] = a as number[]
      return [{ x, y: y / Y_SCALE }]
    }
    case 'fillTriangle': {
      // ground.ts 的 fillTriangle 传的是 6 个数字（x0,y0,x1,y1,x2,y2）
      const n = a as number[]
      return [0, 2, 4].map((i) => ({ x: n[i], y: n[i + 1] / Y_SCALE }))
    }
    case 'fillPoints':
    case 'strokePoints': {
      // fillPoints(points, close)：点数组在第一个参数里
      const pts = a[0] as Array<{ x: number; y: number }>
      return pts.map((p) => ({ x: p.x, y: p.y / Y_SCALE }))
    }
    case 'lineBetween': {
      const [x0, y0, x1, y1] = a as number[]
      return [
        { x: x0, y: y0 / Y_SCALE },
        { x: x1, y: y1 / Y_SCALE },
      ]
    }
    default:
      return []
  }
}

/**
 * 点深入乱石岗多少像素（相对古迹/乱石岗边界）。
 *
 * 边界上的东西会越过边界线一点点：铺石格的转角判定、碎石堆的半径，
 * 以及 terrainNear 给交界带留的 ±55px 抖动（那条掺杂带是故意的）。
 * 这些都不是「乱石岗自己的地被物是砖瓦」。这里只断言**深入乱石岗
 * 90px 以上**的地方没有人造碎料。
 */
function screeDepth(x: number, y: number): number {
  const dx = x - CENTER_X
  const dy = y - CENTER_Y
  return Math.hypot(dx, dy) - ringRadiusAt(RING_OUTER, Math.atan2(dy, dx))
}

describe('乱石岗的地面细节', () => {
  /**
   * 乱石岗（第四带）的语言只有石头：生成器注释与 4b50b3c 的提交说明都写明
   * 「没有断墙、没有水……那些都意味着有人来过，而这一带要说的正是没人来过」，
   * 道具池也只有枯木与断碑。地面细节却原来和古迹带共用碎砖 + 瓦片，
   * 外环一带撒满了人造碎料。
   */
  it('乱石岗里不出现碎砖与瓦片 —— 那些是「有人来过」的痕迹', () => {
    const pad = makePad()
    drawGroundDetail({ add: { graphics: () => pad } } as never, BAJUN_EAST)

    let fill = 0
    let line = 0
    const bad: string[] = []
    let checked = 0
    for (const c of pad.calls) {
      if (c.name === 'fillStyle') fill = c.args[0] as number
      else if (c.name === 'lineStyle') line = c.args[1] as number
      else {
        const color = c.name.startsWith('fill') ? fill : line
        for (const p of worldPoints(c)) {
          if (p.x === undefined || p.y === undefined) {
            throw new Error(`点缺坐标：${c.name} ${JSON.stringify(c.args)}`)
          }
          if (ringAt(p.x, p.y) !== 'scree') continue
          if (screeDepth(p.x, p.y) < 90) continue
          checked++
          if (MANMADE.has(color)) {
            bad.push(`${c.name} 色 ${color.toString(16)} @(${p.x.toFixed(0)},${p.y.toFixed(0)})`)
          }
        }
      }
    }
    if (bad.length) throw new Error(
      `\n乱石岗里出现 ${bad.length} 处人造碎料（碎砖/瓦片）：\n${bad.slice(0, 12).join('\n')}`,
    )
    expect(checked).toBeGreaterThan(0)
  })
})
