import { describe, expect, it } from 'vitest'
import type { Rect } from '../client/ui/hudLayout'
import { minimapPickBearingText, minimapToWorld } from '../client/ui/minimapPick'
import { MAP_H, MAP_W } from '../shared/constants'

// 变异硬化：小地图框的坐标/宽高守卫（任一非有限或零宽高都是坏框）、小于 1 像素的合法框、
// 点在框外时按边夹取（下界 0 而非 1），以及空框不能绕过守卫去算方位。
describe('minimapPick 变异硬化', () => {
  it('框原点任一非有限时点选无效', () => {
    expect(minimapToWorld(10, 10, { x: NaN, y: 0, w: 100, h: 100 } as Rect)).toBeNull()
    expect(minimapToWorld(10, 10, { x: 0, y: NaN, w: 100, h: 100 } as Rect)).toBeNull()
  })

  it('框宽或框高为 0、非有限时点选无效，不能算出无穷大坐标', () => {
    expect(minimapToWorld(10, 10, { x: 0, y: 0, w: 0, h: 100 } as Rect)).toBeNull()
    expect(minimapToWorld(10, 10, { x: 0, y: 0, w: 100, h: 0 } as Rect)).toBeNull()
    expect(minimapToWorld(10, 10, { x: 0, y: 0, w: NaN, h: 100 } as Rect)).toBeNull()
    expect(minimapToWorld(10, 10, { x: 0, y: 0, w: 100, h: NaN } as Rect)).toBeNull()
  })

  it('小于 1 像素的框宽与框高仍按真实比例换算', () => {
    expect(minimapToWorld(0.25, 0, { x: 0, y: 0, w: 0.5, h: 100 } as Rect)).toEqual({ x: MAP_W * 0.5, y: 0 })
    expect(minimapToWorld(0, 0.25, { x: 0, y: 0, w: 100, h: 0.5 } as Rect)).toEqual({ x: 0, y: MAP_H * 0.5 })
  })

  it('点在框左侧外时夹到全图西边界 0，而不是东边界', () => {
    expect(minimapToWorld(-50, 0, { x: 0, y: 0, w: 100, h: 100 } as Rect)?.x).toBe(0)
  })

  it('空框不能绕过守卫去算方位，返回空串', () => {
    expect(minimapPickBearingText(0, 0, { x: 0, y: 0, w: 0, h: 100 } as Rect, 0, 0)).toBe('')
  })
})
