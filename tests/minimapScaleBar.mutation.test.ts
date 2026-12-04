import { describe, expect, it } from 'vitest'
import type { Rect } from '../client/ui/hudLayout'
import { minimapScaleBar } from '../client/ui/minimapScaleBar'
import { MAP_W } from '../shared/constants'

// 变异硬化：小地图框宽高与世界距离的下界（0 是坏值，小于 1 的正值是合法值），
// 条位于框下缘之外 8 像素，以及像素长/纵坐标溢出时整条退化为空。
const EMPTY = { x: 0, y: 0, px: 0, label: '' }

describe('minimapScaleBar 变异硬化', () => {
  it('框宽为 0 时整条退化为空', () => {
    expect(minimapScaleBar({ x: 10, y: 20, w: 0, h: 10 } as Rect, 1000)).toEqual(EMPTY)
  })

  it('框宽小于 1 像素时仍按真实比例算条长', () => {
    expect(minimapScaleBar({ x: 0, y: 0, w: 0.5, h: 10 } as Rect, 1000).px).toBeCloseTo((1000 / MAP_W) * 0.5, 9)
  })

  it('框高为 0 时整条退化为空', () => {
    expect(minimapScaleBar({ x: 10, y: 20, w: 100, h: 0 } as Rect, 1000)).toEqual(EMPTY)
  })

  it('框高小于 1 像素时条仍落在框下缘之外 8 像素处', () => {
    expect(minimapScaleBar({ x: 0, y: 0, w: 100, h: 0.5 } as Rect, 1000).y).toBeCloseTo(8.5, 9)
  })

  it('条位于框下缘之外恰 8 像素', () => {
    expect(minimapScaleBar({ x: 0, y: 20, w: 100, h: 50 } as Rect, 1000).y).toBe(78)
  })

  it('世界距离为 0 时整条退化为空', () => {
    expect(minimapScaleBar({ x: 0, y: 0, w: 100, h: 100 } as Rect, 0)).toEqual(EMPTY)
  })

  it('不足 1 步的世界距离仍画条，标签四舍五入为 1 步', () => {
    const bar = minimapScaleBar({ x: 0, y: 0, w: 100, h: 100 } as Rect, 0.5)
    expect(bar.label).toBe('1 步')
    expect(bar.px).toBeCloseTo((0.5 / MAP_W) * 100, 9)
  })

  it('条长或纵坐标溢出成无穷大时整条退化为空，不能画出无穷长的条', () => {
    expect(minimapScaleBar({ x: 0, y: 0, w: 1e308, h: 10 } as Rect, 1e308)).toEqual(EMPTY)
    expect(minimapScaleBar({ x: 0, y: 1e308, w: 100, h: 1e308 } as Rect, 1000)).toEqual(EMPTY)
  })
})
