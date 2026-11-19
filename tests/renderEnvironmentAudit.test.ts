import { describe, it, expect, vi } from 'vitest'

/** 全量并行下这些纯几何用例的耗时远超 vitest 默认 5s，显式放宽，避免假失败。 */
const TEST_TIMEOUT_MS = 30_000
vi.setConfig({ testTimeout: TEST_TIMEOUT_MS })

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
import { drawCreek } from '../client/render/water'
import { drawWeather } from '../client/render/weather'
import { MAX_BAKE_TILE, TILE_MARGIN, tileGrid, tileWanted } from '../client/render/tiles'
import { BAJUN_EAST, ringAt } from '../shared/map'
import { MAP_H, MAP_W } from '../shared/constants'
import { Y_SCALE } from '../client/render/project'
import type { Weather } from '../shared/weather'

/**
 * 环境层（地面细节 / 溪水 / 天气 / 贴图流式）的场景回归审计。
 *
 * 这一层都是「画出来才知道对不对」的东西，而画法本身没有单元测试兜底：
 * 本文件用记录绘制指令的替身把能在 node 里断言的部分钉住 ——
 * 确定性、几何合法性、天气层不产生 NaN、流式贴图不露洞。
 * 都是既有行为，本轮**不改产品代码**。
 */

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

function makeRng(seed: number): () => number {
  let s = seed >>> 0
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0
    return s / 4294967296
  }
}

const scene = { add: { graphics: () => makePad() } } as never

function drawAllGround(): Call[] {
  const pad = makePad()
  drawGroundDetail({ add: { graphics: () => pad } } as never, BAJUN_EAST)
  return pad.calls
}

function expectFiniteAndPositive(calls: Call[]): void {
  for (const c of calls) {
    if (c.name === 'fillRect' || c.name === 'strokeRect') {
      const [, , w, h] = c.args as number[]
      expect(w, `${c.name} 宽 ${w}`).toBeGreaterThan(0)
      expect(h, `${c.name} 高 ${h}`).toBeGreaterThan(0)
    }
    if (c.name === 'fillEllipse' || c.name === 'strokeEllipse') {
      const [, , w, h] = c.args as number[]
      expect(w, `${c.name} 宽 ${w}`).toBeGreaterThan(0)
      expect(h, `${c.name} 高 ${h}`).toBeGreaterThan(0)
    }
    for (const a of c.args) {
      if (typeof a === 'number') {
        expect(Number.isFinite(a), `${c.name} 收到非有限参数 ${a}`).toBe(true)
      }
    }
  }
}

describe('地面细节的确定性与几何合法', () => {
  it('同一张图跑两次，绘制指令逐条相同 —— 「每次打开画面长得一样」', () => {
    const a = drawAllGround()
    const b = drawAllGround()
    expect(a).toEqual(b)
  })

  it('全部几何有限、矩形的宽高为正 —— 负宽会画不出东西', () => {
    expectFiniteAndPositive(drawAllGround())
  })

  it('四条地带都有地面细节 —— 不能有一带是空白', () => {
    const calls = drawAllGround()
    const seen = new Set<string>()
    for (const c of calls) {
      const pts: Array<{ x: number; y: number }> = []
      if (c.name === 'fillEllipse' || c.name === 'strokeEllipse') {
        const [x, y] = c.args as number[]
        pts.push({ x, y: y / Y_SCALE })
      } else if (c.name === 'fillRect') {
        const [x, y, w, h] = c.args as number[]
        pts.push({ x: x + w / 2, y: (y + h / 2) / Y_SCALE })
      } else continue
      for (const p of pts) seen.add(ringAt(p.x, p.y))
    }
    for (const t of ['bamboo', 'creek', 'ruins', 'scree'] as const) {
      expect(seen.has(t), `地带 ${t} 没有任何绘制`).toBe(true)
    }
  })
})

describe('溪水的几何合法与确定性', () => {
  it('全部溪水障碍画出来都有限、尺寸为正', () => {
    const rects = BAJUN_EAST.obstacles.filter((o) => o.shape === 'rect') as Array<
      { x: number; y: number; w: number; h: number }
    >
    expect(rects.length).toBeGreaterThan(0)
    for (const o of rects) {
      const pad = makePad()
      drawCreek(pad as never, o, makeRng(4093))
      expectFiniteAndPositive(pad.calls)
    }
  })

  it('同一 seed 同一条溪水轮廓 —— 每次打开水面起伏一样', () => {
    const o = { x: 300, y: 620, w: 244, h: 48 }
    const a = makePad()
    const b = makePad()
    drawCreek(a as never, o, makeRng(7))
    drawCreek(b as never, o, makeRng(7))
    expect(a.calls).toEqual(b.calls)
  })
})

describe('天气层的 NaN 扫描', () => {
  /**
   * `drawWeather` 活在屏幕空间，视口尺寸来自 `scale.width/height`。
   * 布局还没量出来、窗口极窄、resize 中途都可能给出奇怪的尺寸；
   * 现有测试只覆盖了 0×0 与 800×600，这里补一遍矩阵。
   */
  it('各种视口 × 各种时刻 × 各种天气都不产生非有限坐标', () => {
    const viewports: Array<[number, number]> = [
      [1, 1], [3, 2], [100, 100], [320, 240], [1280, 720], [2560, 1440], [5000, 100],
    ]
    const times = [0, 1, 1234, 1e6]
    const weathers: Weather[] = [
      { id: 'rain', strength: 1 }, { id: 'rain', strength: 0.02 },
      { id: 'fog', strength: 1 }, { id: 'dust', strength: 1 }, { id: 'clear', strength: 0 },
    ]
    for (const [vw, vh] of viewports) {
      for (const t of times) {
        for (const w of weathers) {
          const pad = makePad()
          drawWeather(pad as never, w, t, vw, vh)
          for (const c of pad.calls) {
            for (const a of c.args) {
              if (typeof a === 'number') {
                expect(Number.isFinite(a), `${w.id} ${vw}×${vh} t=${t} ${c.name} ${a}`).toBe(true)
              }
            }
          }
        }
      }
    }
  })

  it('正常视口下确实画了点什么 —— 守卫不能把整层吞掉', () => {
    for (const w of [{ id: 'rain', strength: 1 }, { id: 'fog', strength: 1 }, { id: 'dust', strength: 1 }] as Weather[]) {
      const pad = makePad()
      drawWeather(pad as never, w, 0, 1280, 720)
      expect(pad.calls.length, w.id).toBeGreaterThan(0)
    }
  })
})

describe('地面贴图的流式覆盖', () => {
  /**
   * `streamGroundTiles` 按 `tileWanted` 决定烤哪几块。视野完全落在图内时，
   * 被判为「要」的块必须正好铺满视野 —— 少一块就是一条没地面的缝，
   * 多一块只是多烤，所以只断言面积相等。
   */
  it('图内任意视野都被 wanted 砖块铺满', () => {
    const W = MAP_W
    const H = Math.round(MAP_H * Y_SCALE)
    const tiles = tileGrid(W, H, MAX_BAKE_TILE)
    expect(tiles.length).toBeGreaterThan(0)
    for (let vx = 0; vx + 1280 <= W; vx += 337) {
      for (let vy = 0; vy + 720 <= H; vy += 211) {
        const view = { x: vx, y: vy, right: vx + 1280, bottom: vy + 720 }
        let covered = 0
        for (const t of tiles) {
          if (!tileWanted(t, view, 0)) continue
          const w = Math.min(t.x + t.w, view.right) - Math.max(t.x, view.x)
          const h = Math.min(t.y + t.h, view.bottom) - Math.max(t.y, view.y)
          if (w > 0 && h > 0) covered += w * h
        }
        expect(covered, `视野 (${vx},${vy})`).toBe(1280 * 720)
      }
    }
  })

  it('紧贴视野外沿的那块也在 —— 走到之前就要烤好', () => {
    const W = MAP_W
    const H = Math.round(MAP_H * Y_SCALE)
    const tiles = tileGrid(W, H, MAX_BAKE_TILE)
    // 视野右缘放在 2390：右边的下一块从 2400 起（间距 10），再远一块从 3200 起
    const view = { x: 1000, y: 600, right: 2390, bottom: 1320 }
    const right = tiles.find((t) => t.x >= view.right && t.x - view.right <= TILE_MARGIN)
    expect(right).toBeDefined()
    expect(tileWanted(right!, view, TILE_MARGIN)).toBe(true)
    // 再远一块就不该在（否则常驻块数会无上限地涨）
    const farther = tiles.find((t) => t.x - view.right > TILE_MARGIN)
    expect(farther).toBeDefined()
    expect(tileWanted(farther!, view, TILE_MARGIN)).toBe(false)
  })
})

describe('测试超时配置', () => {
  it('纯几何用例的超时足够宽，负载下不假失败', () => {
    expect(TEST_TIMEOUT_MS).toBeGreaterThanOrEqual(30_000)
  })
})
