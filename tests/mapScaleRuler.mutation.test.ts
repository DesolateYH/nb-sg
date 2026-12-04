import { describe, expect, it } from 'vitest'
import { MAP_W } from '../shared/constants'
import { RULER_STEPS, pickRulerStep, rulerPx } from '../client/ui/mapScaleRuler'

// 变异硬化：钉住候选步长表（demo 规格）、宽与预算的下界、预算的边界（含等于）、
// 一整步像素长的小数与坏值兜底。
describe('mapScaleRuler 变异硬化', () => {
  it('候选整步长表按规格固定为 50/100/200/500/1000/2000', () => {
    expect([...RULER_STEPS]).toEqual([50, 100, 200, 500, 1000, 2000])
  })

  it('小地图宽为 0 时无整步可选', () => {
    expect(pickRulerStep(0, 100)).toBe(0)
  })

  it('小地图宽 0.5 像素仍是合法宽度，最大档 2000 放得下', () => {
    expect(pickRulerStep(0.5, 100)).toBe(2000)
  })

  it('预算 0.6 像素时只放得下 50 步那一档', () => {
    expect(pickRulerStep(96, 0.6)).toBe(50)
  })

  it('像素预算恰好等于一档的像素长时该档算放得下（含等于）', () => {
    expect(pickRulerStep(MAP_W, 500)).toBe(500)
  })

  it('一整步的像素长按真实小数计算，不被下界抬到 1', () => {
    expect(rulerPx(0.5, 100)).toBeCloseTo((100 * 0.5) / MAP_W, 9)
    expect(rulerPx(MAP_W, 0.5)).toBe(0.5)
  })

  it('负宽度与像素长溢出为非有限值时都返回 0', () => {
    expect(rulerPx(-5, 100)).toBe(0)
    expect(rulerPx(1e308, 1e308)).toBe(0)
  })
})
