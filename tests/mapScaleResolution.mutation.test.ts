import { describe, expect, it } from 'vitest'
import { MAP_W } from '../shared/constants'
import { unitsPerPixel } from '../client/ui/mapScaleResolution'

// 变异硬化：小地图宽为 1 像素是合法宽度（下界只挡 ≤0），不能被当成坏宽度返回 0。
describe('mapScaleResolution 变异硬化', () => {
  it('宽度为 1 像素时，一像素代表全图宽度的步数', () => {
    expect(unitsPerPixel(1)).toBe(MAP_W)
  })
})
