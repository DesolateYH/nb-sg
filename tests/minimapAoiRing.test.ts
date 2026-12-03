import { describe, expect, it } from 'vitest'
import { aoiRingText, minimapAoiRingPx } from '../client/ui/minimapAoiRing'
import { AOI_RADIUS, MAP_W } from '../shared/constants'
import type { Rect } from '../client/ui/hudLayout'

const RECT: Rect = { x: 100, y: 20, w: 168, h: 168 }

describe('minimapAoiRingPx — 小地图上的可见范围圈半径', () => {
  it('默认按服务端的可见半径（AOI_RADIUS）换算成小地图像素', () => {
    expect(minimapAoiRingPx(RECT)).toBeCloseTo((AOI_RADIUS / MAP_W) * RECT.w)
  })

  it('半径超出小地图框时封顶在框的内切圆上', () => {
    expect(minimapAoiRingPx(RECT, MAP_W)).toBe(RECT.w / 2)
  })

  it('圈旁的说明写出可见半径的步数', () => {
    expect(aoiRingText()).toBe(`可见范围约 ${AOI_RADIUS} 步`)
  })

  it('半径非正或坏输入返回 0', () => {
    expect(minimapAoiRingPx(RECT, 0)).toBe(0)
    expect(minimapAoiRingPx(RECT, -10)).toBe(0)
    expect(minimapAoiRingPx(RECT, NaN)).toBe(0)
    expect(minimapAoiRingPx({ x: 0, y: 0, w: NaN, h: 168 })).toBe(0)
  })
})
