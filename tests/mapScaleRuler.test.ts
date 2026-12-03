import { describe, expect, it } from 'vitest'
import { pickRulerStep, RULER_STEPS, rulerBar, rulerPx } from '../client/ui/mapScaleRuler'
import { MAP_W } from '../shared/constants'

const RECT_W = 168

describe('pickRulerStep — 小地图比例尺的整步长', () => {
  it('在给定像素预算内挑最大的整步长', () => {
    // 168px 小地图：每步 168/9600 px。预算 40px 能放下 2000 步（约 35px），放不下 5000
    expect(pickRulerStep(168, 40)).toBe(2000)
  })

  it('预算更紧时退到更小的整步长', () => {
    // 预算 10px 时 1000 步约 17.5px 放不下，500 步约 8.75px 可以
    expect(pickRulerStep(168, 10)).toBe(500)
  })

  it('返回值一定是候选表里的步长且不超预算', () => {
    for (const budget of [1, 5, 12, 30, 80, 200]) {
      const s = pickRulerStep(168, budget)
      if (s === 0) continue
      expect(RULER_STEPS).toContain(s)
      expect((s / MAP_W) * 168).toBeLessThanOrEqual(budget)
    }
  })

  it('一步都放不下时返回 0', () => {
    expect(pickRulerStep(168, 0.001)).toBe(0)
  })

  it('坏输入返回 0', () => {
    expect(pickRulerStep(NaN, 40)).toBe(0)
    expect(pickRulerStep(168, Infinity)).toBe(0)
    expect(pickRulerStep(-1, 40)).toBe(0)
    expect(pickRulerStep(168, -5)).toBe(0)
  })
})

describe('rulerBar — 按预算选出的整步比例尺', () => {
  it('挑出的整步、像素长与标签对得上', () => {
    const b = rulerBar(RECT_W, 40)
    expect(b).toEqual({ step: 2000, px: rulerPx(RECT_W, 2000), label: '2000 步' })
  })

  it('一步都放不下时整步为 0、标签为空', () => {
    expect(rulerBar(RECT_W, 0.001)).toEqual({ step: 0, px: 0, label: '' })
  })
})

describe('rulerPx — 一整步在小地图上占的像素长', () => {
  it('按小地图宽度与全图宽度换算', () => {
    expect(rulerPx(168, 1000)).toBeCloseTo((1000 / MAP_W) * 168)
  })

  it('步长为 0、负数或坏输入返回 0', () => {
    expect(rulerPx(168, 0)).toBe(0)
    expect(rulerPx(168, -100)).toBe(0)
    expect(rulerPx(NaN, 1000)).toBe(0)
    expect(rulerPx(168, Infinity)).toBe(0)
  })
})
