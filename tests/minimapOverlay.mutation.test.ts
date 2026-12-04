import { describe, expect, it } from 'vitest'
import type { Rect } from '../client/ui/hudLayout'
import { miniAoiRing, miniEdgeHint, miniNorthMark, miniViewFrame, miniZoneTagsFor } from '../client/ui/minimapOverlay'
import { minimapZoneLabels } from '../client/ui/minimapZoneLabels'
import { AOI_RADIUS, MAP_W } from '../shared/constants'

// 变异硬化：近边提示的 600 步上限（含等于）、不画圈的空结果（圆心与半径都是 0）、
// 小地图框与自己坐标的 0 下界、镜头框零面积判定、北字位置与带字标的原点相对坐标。
describe('minimapOverlay 变异硬化', () => {
  it('近边提示恰在 600 步时仍提示，601 步不提示', () => {
    expect(miniEdgeHint(600, 5000)).toBe('离西边 600 步')
    expect(miniEdgeHint(601, 5000)).toBe('')
  })

  it('不画圈时返回圆心与半径全为 0 的空环', () => {
    expect(miniAoiRing({ x: NaN, y: 0, w: 100, h: 100 } as Rect, { x: 1, y: 1 })).toEqual({ cx: 0, cy: 0, r: 0 })
  })

  it('框为空或坐标非有限时不画圈，不能因守卫被绕过而抛错或误画', () => {
    expect(miniAoiRing(null as unknown as Rect, { x: 1, y: 1 })).toEqual({ cx: 0, cy: 0, r: 0 })
    expect(miniAoiRing({ x: 0, y: NaN, w: 100, h: 100 } as Rect, { x: 1, y: 1 })).toEqual({ cx: 0, cy: 0, r: 0 })
  })

  it('框宽为 0 时不画圈，不能露出圆心在框原点的零半径圈', () => {
    expect(miniAoiRing({ x: 50, y: 50, w: 0, h: 100 } as Rect, { x: 100, y: 100 })).toEqual({ cx: 0, cy: 0, r: 0 })
  })

  it('半径小于 1 像素的正值照常画圈', () => {
    const r = miniAoiRing({ x: 0, y: 0, w: 3.2, h: 100 } as Rect, { x: 0, y: 0 }).r
    expect(r).toBeCloseTo((AOI_RADIUS * 3.2) / MAP_W, 9)
    expect(r).toBeGreaterThan(0)
    expect(r).toBeLessThan(1)
  })

  it('自己在图的西北角时圆心为框原点，不被下界抬到 1 像素', () => {
    const ring = miniAoiRing({ x: 0, y: 0, w: MAP_W, h: MAP_W } as Rect, { x: 0, y: 0 })
    expect(ring.cx).toBe(0)
    expect(ring.cy).toBe(0)
  })

  it('镜头框零面积时不画，不是零宽的空框', () => {
    expect(miniViewFrame({ x: 0, y: 0, w: MAP_W, h: MAP_W } as Rect, { x: 0, y: 0, w: 0, h: 10 })).toBeNull()
    // 镜头整个在图的东边界之外：水平裁切后宽为 0，垂直仍有高度，也不画
    expect(miniViewFrame({ x: 0, y: 0, w: MAP_W, h: MAP_W } as Rect, { x: MAP_W + 100, y: 0, w: 50, h: 50 })).toBeNull()
  })

  it('小于 1 步的镜头框按真实面积计，不被下界抬成空', () => {
    expect(miniViewFrame({ x: 0, y: 0, w: MAP_W, h: MAP_W } as Rect, { x: 0, y: 0, w: 0.5, h: 0.5 })).not.toBeNull()
  })

  it('小于 1 像素的方框宽仍能定位北字，位于上缘正中', () => {
    expect(miniNorthMark({ x: 0, y: 0, w: 0.5, h: 10 } as Rect)).toEqual({ x: 0.25, y: 10 })
  })

  it('带字标位置相对方框原点计算，与以原点为框的结果一致', () => {
    expect(miniZoneTagsFor(100)).toEqual(minimapZoneLabels({ x: 0, y: 0, w: 100, h: 100 }))
  })
})
