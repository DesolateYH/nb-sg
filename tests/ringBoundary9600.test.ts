import { describe, it, expect } from 'vitest'
import { CENTER_X, CENTER_Y, MAP_H, MAP_W, RING_INNER, RING_MID, RING_OUTER } from '../shared/constants'
import { ringBoundary } from '../shared/map'

describe('ringBoundary9600', () => {
  it('三条环带边界点都在图内', () => {
    for (const base of [RING_INNER, RING_MID, RING_OUTER]) {
      for (const p of ringBoundary(base, 64)) {
        expect(p.x).toBeGreaterThanOrEqual(0)
        expect(p.x).toBeLessThanOrEqual(MAP_W)
        expect(p.y).toBeGreaterThanOrEqual(0)
        expect(p.y).toBeLessThanOrEqual(MAP_H)
      }
    }
  })
  it('同角度下内/中/外半径严格递增，不相交', () => {
    const steps = 64
    for (let i = 0; i < steps; i++) {
      const a = (Math.PI * 2 * i) / steps
      const rIn = Math.hypot(
        ringBoundary(RING_INNER, steps)[i].x - CENTER_X,
        ringBoundary(RING_INNER, steps)[i].y - CENTER_Y,
      )
      const rMid = Math.hypot(
        ringBoundary(RING_MID, steps)[i].x - CENTER_X,
        ringBoundary(RING_MID, steps)[i].y - CENTER_Y,
      )
      const rOut = Math.hypot(
        ringBoundary(RING_OUTER, steps)[i].x - CENTER_X,
        ringBoundary(RING_OUTER, steps)[i].y - CENTER_Y,
      )
      expect(rIn).toBeLessThan(rMid)
      expect(rMid).toBeLessThan(rOut)
    }
  })
  it('最外环留出 100px 余量', () => {
    const max = Math.max(...ringBoundary(RING_OUTER, 64).map((p) =>
      Math.hypot(p.x - CENTER_X, p.y - CENTER_Y),
    ))
    expect(MAP_W / 2 - max).toBeGreaterThan(100)
    expect(max).toBeLessThan(MAP_W / 2)
  })
})
