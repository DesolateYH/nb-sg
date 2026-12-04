import { describe, it, expect } from 'vitest'
import { miniAoiRing } from '../client/ui/minimapOverlay'
import { miniBlipPoint } from '../client/render/minimap'
import { AOI_RADIUS, MAP_W } from '../shared/constants'

const RECT = { x: 800, y: 12, w: 168, h: 168 }

describe('小地图可见范围圈的组装', () => {
  it('圆心与小地图上自己的点一致（同一套投影）', () => {
    const me = { x: 3200, y: 6100 }
    const ring = miniAoiRing(RECT, me)
    const p = miniBlipPoint(me.x, me.y, RECT)
    expect(ring.cx).toBeCloseTo(p.x, 9)
    expect(ring.cy).toBeCloseTo(p.y, 9)
  })

  it('半径按 AOI_RADIUS 的全图比例缩到小地图上', () => {
    const ring = miniAoiRing(RECT, { x: 4800, y: 4800 })
    expect(ring.r).toBeCloseTo(AOI_RADIUS * (RECT.w / MAP_W), 9)
  })

  it('自己坐标非有限时不画圈（r=0），不伪造位置', () => {
    expect(miniAoiRing(RECT, { x: NaN, y: 10 }).r).toBe(0)
    expect(miniAoiRing(RECT, { x: 10, y: Infinity }).r).toBe(0)
  })

  it('坏方框时不画圈', () => {
    expect(miniAoiRing({ x: 0, y: 0, w: 0, h: 168 }, { x: 1, y: 1 }).r).toBe(0)
    expect(miniAoiRing({ x: 0, y: 0, w: NaN, h: 168 }, { x: 1, y: 1 }).r).toBe(0)
  })
})
