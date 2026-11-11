import { describe, it, expect } from 'vitest'
import { Y_SCALE, screenY, worldYOf, depthOf } from '../client/render/project'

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
})