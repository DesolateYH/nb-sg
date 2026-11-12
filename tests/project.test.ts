import { describe, it, expect, vi } from 'vitest'
import { Y_SCALE, screenY, worldYOf, depthOf, inView, fillWorldCircle, strokeWorldCircle } from '../client/render/project'

describe('project', () => {
  it('screenY 把世界 y 投影到屏幕 y', () => {
    expect(screenY(100)).toBe(100 * Y_SCALE)
    expect(screenY(100, 10)).toBe(100 * Y_SCALE - 10)
  })

  it('worldYOf 是 screenY 的反函数', () => {
    expect(worldYOf(screenY(123.4))).toBeCloseTo(123.4, 9)
  })

  it('depthOf 按世界 y 排序', () => {
    expect(depthOf(42.7)).toBe(43)
  })

  it('非有限输入不产生 NaN —— 坏坐标退化成 0', () => {
    for (const bad of [NaN, Infinity, -Infinity]) {
      expect(Number.isFinite(screenY(bad))).toBe(true)
      expect(screenY(bad)).toBe(0)
      expect(Number.isFinite(worldYOf(bad))).toBe(true)
      expect(worldYOf(bad)).toBe(0)
      expect(Number.isFinite(depthOf(bad))).toBe(true)
      expect(depthOf(bad)).toBe(0)
    }
  })

  const camAt = (x: number, y: number, w: number, h: number) => ({
    worldView: { x, y, right: x + w, bottom: y + h },
  }) as any

  it('inView：坏坐标一律判出视野外，不建对象', () => {
    const cam = camAt(0, 0, 1280, 720)
    for (const bad of [NaN, Infinity, -Infinity]) {
      expect(inView(cam, bad, 100)).toBe(false)
      expect(inView(cam, 100, bad)).toBe(false)
    }
    // NaN y 经 screenY 会退化成 0，正好落在视野内——必须显式判 false
    expect(inView(cam, 100, NaN)).toBe(false)
  })

  it('inView：非有限 margin 按 0 处理，不改变判定', () => {
    const cam = camAt(0, 0, 1280, 720)
    expect(inView(cam, 100, 100, NaN)).toBe(inView(cam, 100, 100, 0))
    expect(inView(cam, 100, 100, Infinity)).toBe(inView(cam, 100, 100, 0))
  })

  it('fill/strokeWorldCircle：坏半径直接跳过，不调 Phaser', () => {
    for (const badR of [NaN, Infinity, -Infinity, -5, 0]) {
      const fill = vi.fn()
      const stroke = vi.fn()
      fillWorldCircle({ fillEllipse: fill } as any, 10, 20, badR)
      strokeWorldCircle({ strokeEllipse: stroke } as any, 10, 20, badR)
      expect(fill).not.toHaveBeenCalled()
      expect(stroke).not.toHaveBeenCalled()
    }
  })

  it('fill/strokeWorldCircle：坏坐标直接跳过，不调 Phaser', () => {
    for (const bad of [NaN, Infinity, -Infinity]) {
      const fill = vi.fn()
      const stroke = vi.fn()
      fillWorldCircle({ fillEllipse: fill } as any, bad, 20, 10)
      strokeWorldCircle({ strokeEllipse: stroke } as any, 10, bad, 10)
      expect(fill).not.toHaveBeenCalled()
      expect(stroke).not.toHaveBeenCalled()
    }
  })
})
