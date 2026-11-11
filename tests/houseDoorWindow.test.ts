import { describe, it, expect, vi } from 'vitest'

/**
 * 村舍门 / 窗不相交的回归。
 *
 * `house.ts` 的窗固定在右端（`o.x + o.w - 30`，宽 16），门的位置是随机的
 * （`o.x + 8 + rng() * (o.w - doorW - 16)`）。原实现没有把窗让开，于是门可以
 * 滑到窗底下——窗画在门之上，读作「门上开了一扇窗」。四间真实的院子
 * （shared/map.ts 的障碍）在默认 rng 下全部命中。
 *
 * 这里用记录绘制指令的 Graphics 替身跑真实 `drawHouse`，把门洞与窗洞两个
 * 矩形找出来，断言它们不相交。覆盖四间真实院子 × 一批种子。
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

import { drawHouse, type Rect } from '../client/render/house'
import { BAJUN_EAST, ringAt, type Obstacle } from '../shared/map'

interface Call { name: string; args: unknown[] }

interface RecPad {
  calls: Call[]
  fillStyle: (...a: unknown[]) => void
  fillRect: (...a: number[]) => void
  fillEllipse: (...a: number[]) => void
  fillCircle: (...a: number[]) => void
  fillTriangle: (...a: number[]) => void
  fillPoints: (...a: unknown[]) => void
  lineStyle: (...a: unknown[]) => void
  lineBetween: (...a: number[]) => void
  strokeRect: (...a: number[]) => void
  clear: () => void
  destroy: () => void
  beginPath: () => void
  moveTo: (...a: number[]) => void
  lineTo: (...a: number[]) => void
  strokePath: () => void
}

function makePad(): RecPad {
  const calls: Call[] = []
  const rec = (name: string) => (...args: unknown[]) => { calls.push({ name, args }) }
  return {
    calls,
    fillStyle: rec('fillStyle'),
    fillRect: rec('fillRect'),
    fillEllipse: rec('fillEllipse'),
    fillCircle: rec('fillCircle'),
    fillTriangle: rec('fillTriangle'),
    fillPoints: rec('fillPoints'),
    lineStyle: rec('lineStyle'),
    lineBetween: rec('lineBetween'),
    strokeRect: rec('strokeRect'),
    clear: () => {},
    destroy: () => {},
    beginPath: () => {},
    moveTo: rec('moveTo'),
    lineTo: rec('lineTo'),
    strokePath: () => {},
  }
}

function makeRng(seed: number): () => number {
  let s = seed >>> 0
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0
    return s / 4294967296
  }
}

/**
 * 把用例编号搅散再喂给 LCG。
 *
 * 直接用 1、2、3… 当种子是不行的：LCG 的第一拍是 `s·a + c`，种子挨着时
 * 输出几乎一样（实测 1..200 的首拍只差 0.007），门全挤在一处，
 * 「门会不会滑到窗底下」就永远测不到。
 */
function seedOf(seed: number): number {
  let x = seed >>> 0
  x = Math.imul(x ^ (x >>> 16), 0x45d9f3b)
  x = Math.imul(x ^ (x >>> 16), 0x45d9f3b)
  return (x ^ (x >>> 16)) >>> 0
}

function rngFor(seed: number): () => number {
  return makeRng(seedOf(seed))
}

/**
 * 中心村真实的院落，**从 shared/map.ts 现算**而不是写死。
 *
 * 写死的版本（tests/house.test.ts 的 HOUSES）还是 2400 图时代的坐标，
 * 图放大到 4800 之后没跟着改——它注释里写着「取自 shared/map.ts 的 obstacles」，
 * 其实已经对不上了。现算的版本永远不会过期。
 *
 * 只取内环的矩形障碍，并排除 32×32 的填角碎石（生成器用来填平孤岛的补丁）。
 */
const HOUSES: Rect[] = BAJUN_EAST.obstacles
  .filter((o): o is Extract<Obstacle, { shape: 'rect' }> => o.shape === 'rect')
  .filter((o) => ringAt(o.x + o.w / 2, o.y + o.h / 2) === 'bamboo')
  .filter((o) => o.w > 50)
  .map((o) => ({ x: o.x, y: o.y, w: o.w, h: o.h }))

/**
 * 门洞与窗洞的矩形。按色号 + 尺寸认，免得依赖绘制顺序。
 * 不够宽的屋子（o.w ≤ 90）不开窗，返回 null。
 */
function findDoorWin(pad: RecPad, o: Rect): { door: number[]; win: number[] | null } | null {
  let door: number[] | null = null
  let win: number[] | null = null
  let color = 0
  for (const c of pad.calls) {
    if (c.name === 'fillStyle') color = c.args[0] as number
    if (c.name !== 'fillRect') continue
    const r = c.args as number[]
    if (color === 0x241d17 && r[2] === 15) door = r
    if (color === 0x2b241c && r[2] === 16 && r[3] === 12) win = r
  }
  if (!door) throw new Error('没找到门洞——画法改了，测试要跟着改')
  if (!win && o.w > 90) throw new Error('没找到窗洞——画法改了，测试要跟着改')
  return { door, win }
}

/** 两个矩形是否相交（边贴边不算） */
function overlap(a: number[], b: number[]): boolean {
  const ox = Math.min(a[0] + a[2], b[0] + b[2]) - Math.max(a[0], b[0])
  const oy = Math.min(a[1] + a[3], b[1] + b[3]) - Math.max(a[1], b[1])
  return ox > 0 && oy > 0
}

describe('村舍门 / 窗', () => {
  it('开窗的院子门与窗不相交', () => {
    for (const o of HOUSES) {
      if (o.w <= 90) continue
      const pad = makePad()
      drawHouse(pad as never, o, 60, rngFor(4093))
      const { door, win } = findDoorWin(pad, o)!
      expect(overlap(door, win!), `${JSON.stringify(o)} 门 ${door} 窗 ${win}`).toBe(false)
    }
  })

  it('一批种子下门与窗都不相交 —— 门可以随机，但不能滑到窗底下', () => {
    for (const o of HOUSES) {
      if (o.w <= 90) continue
      for (let seed = 1; seed <= 200; seed++) {
        const pad = makePad()
        drawHouse(pad as never, o, 60, rngFor(seed))
        const { door, win } = findDoorWin(pad, o)!
        expect(overlap(door, win!), `seed ${seed} ${JSON.stringify(o)} 门 ${door} 窗 ${win}`).toBe(false)
      }
    }
  })

  it('不开窗的院子门仍然留在墙上 —— 修完不能把门推出墙外', () => {
    for (const o of HOUSES) {
      if (o.w > 90) continue
      for (let seed = 1; seed <= 200; seed++) {
        const pad = makePad()
        drawHouse(pad as never, o, 60, rngFor(seed))
        const { door } = findDoorWin(pad, o)!
        expect(door[0], `seed ${seed} ${JSON.stringify(o)}`).toBeGreaterThan(o.x)
        expect(door[0] + door[2], `seed ${seed} ${JSON.stringify(o)}`).toBeLessThan(o.x + o.w - 3)
      }
    }
  })

  it('门的移动范围仍然够宽 —— 修完不能变成一扇钉死的门', () => {
    const o = HOUSES.find((h) => h.w > 90)!
    const xs: number[] = []
    for (let seed = 1; seed <= 200; seed++) {
      const pad = makePad()
      drawHouse(pad as never, o, 60, rngFor(seed))
      xs.push(findDoorWin(pad, o)!.door[0])
    }
    const span = Math.max(...xs) - Math.min(...xs)
    expect(span).toBeGreaterThan(30)
    expect(new Set(xs.map((x) => Math.round(x))).size).toBeGreaterThan(10)
  })
})
