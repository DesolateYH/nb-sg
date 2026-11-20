import { describe, it, expect } from 'vitest'
import { createHash } from 'node:crypto'
import { drawCreek } from '../client/render/water'

/**
 * 回归钉子：粼光改走波列之后，**门限判定必须仍用未位移的采样点**。
 *
 * 否则靠近 fbm 0.47 门限的亮线会因几像素位移翻过门限，shimmer 循环吞掉的
 * rng 个数就变了，后续泡沫 / 芦苇的撒点整体错位 —— 水面还是那块水面，
 * 但「加了一点波纹」顺手把岸线重画了。这里只哈希 shimmer 之后的指令段
 * （泡沫、芦苇）：亮线本身的 x 位移是这次想要的改动，不该被钉住。
 * 期望值取自加波列之前的 drawCreek（HEAD）。
 */
function makePad() {
  const calls: unknown[][] = []
  const rec = (name: string) => (...args: unknown[]) => { calls.push([name, ...args]) }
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

function downstreamHash(o: { x: number; y: number; w: number; h: number }, seed: number): string {
  const pad = makePad()
  drawCreek(pad as never, o, makeRng(seed))
  let lastShimmer = -1
  pad.calls.forEach((c, i) => { if (c[0] === 'fillRect') lastShimmer = i })
  const tail = pad.calls.slice(lastShimmer + 1)
  return createHash('sha256').update(JSON.stringify(tail)).digest('hex').slice(0, 16)
}

describe('drawCreek 波列化不扰动下游 rng', () => {
  it('水平溪：泡沫 / 芦苇与加波列之前逐字相同', () => {
    expect(downstreamHash({ x: 300, y: 620, w: 300, h: 40 }, 2)).toBe('89964881b479d474')
  })

  it('竖向溪：泡沫 / 芦苇与加波列之前逐字相同', () => {
    expect(downstreamHash({ x: 300, y: 620, w: 40, h: 260 }, 4093)).toBe('839c50bb105e9005')
  })

  it('小水洼：泡沫 / 芦苇与加波列之前逐字相同', () => {
    expect(downstreamHash({ x: 0, y: 0, w: 120, h: 30 }, 7)).toBe('098d392aab3bb1e1')
  })
})
