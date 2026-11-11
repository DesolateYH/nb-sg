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

import { drawCreek } from '../client/render/water'
import { screenY } from '../client/render/project'

/**
 * 溪水岸线泡沫的覆盖。
 *
 * `drawCreek` 的注释写「只画顺流那两条长边，短边（上下游端口）不画」——
 * 也就是两条长边都要有泡沫，只是不画端口。代码原来只画了朝镜头那一条
 * （水平溪画下边缘、垂直溪画右边缘），另一条长边干干净净。
 *
 * 这里用记录绘制指令的 Graphics 替身跑真实 `drawCreek`，数两条长边上的
 * 水平泡沫线（尾波是斜线，不会混进来）。
 */

function makePad() {
  const calls: { name: string; args: unknown[] }[] = []
  const rec = (name: string) => (...args: unknown[]) => { calls.push({ name, args }) }
  return {
    calls,
    clear: () => {},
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
  }
}

function makeRng(seed: number): () => number {
  let s = seed >>> 0
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0
    return s / 4294967296
  }
}

/** 两条长边上的水平泡沫线数量 */
function foamByEdge(calls: { name: string; args: unknown[] }[], o: { x: number; y: number; w: number; h: number }) {
  const horiz = o.w >= o.h
  const edges = horiz
    ? [screenY(o.y) - 1, screenY(o.y + o.h) + 1]
    : [o.x - 1, o.x + o.w + 1]
  const count = (at: number, horizontal: boolean): number =>
    calls.filter((c) => {
      if (c.name !== 'lineBetween') return false
      const a = c.args as number[]
      // 泡沫是水平的（顺流方向），尾波是斜的；这里按「与长边平行」数
      return horizontal
        ? a[1] === a[3] && Math.abs(a[1] - at) < 0.01
        : a[0] === a[2] && Math.abs(a[0] - at) < 0.01
    }).length
  return { first: count(edges[0], horiz), second: count(edges[1], horiz) }
}

describe('drawCreek 岸线泡沫', () => {
  it('水平溪的两条长边都有泡沫 —— 注释写的是「两条长边」', () => {
    const pad = makePad()
    drawCreek(pad as never, { x: 300, y: 620, w: 300, h: 40 }, makeRng(4093))
    const { first, second } = foamByEdge(pad.calls, { x: 300, y: 620, w: 300, h: 40 })
    expect(first).toBeGreaterThan(0)
    expect(second).toBeGreaterThan(0)
  })

  it('垂直溪的两条长边都有泡沫', () => {
    const pad = makePad()
    drawCreek(pad as never, { x: 300, y: 620, w: 40, h: 260 }, makeRng(4093))
    const { first, second } = foamByEdge(pad.calls, { x: 300, y: 620, w: 40, h: 260 })
    expect(first).toBeGreaterThan(0)
    expect(second).toBeGreaterThan(0)
  })
})
