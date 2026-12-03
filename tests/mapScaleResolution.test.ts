import { describe, expect, it } from 'vitest'
import { resolutionText, unitsPerPixel } from '../client/ui/mapScaleResolution'
import { MAP_W } from '../shared/constants'

describe('unitsPerPixel — 小地图上一个像素代表多少世界步', () => {
  it('全图宽除以小地图宽', () => {
    expect(unitsPerPixel(168)).toBeCloseTo(MAP_W / 168)
  })

  it('非正或非有限宽度返回 0', () => {
    expect(unitsPerPixel(0)).toBe(0)
    expect(unitsPerPixel(-3)).toBe(0)
    expect(unitsPerPixel(NaN)).toBe(0)
  })
})

describe('resolutionText — 「小地图 1 像素约 57 步」', () => {
  it('按取整后的步数写出', () => {
    expect(resolutionText(168)).toBe(`小地图 1 像素约 ${Math.round(MAP_W / 168)} 步`)
  })

  it('坏宽度返回空串', () => {
    expect(resolutionText(0)).toBe('')
    expect(resolutionText(NaN)).toBe('')
  })
})
