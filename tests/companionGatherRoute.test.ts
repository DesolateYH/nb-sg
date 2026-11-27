import { describe, it, expect } from 'vitest'
import { gatherRoute, gatherRouteText } from '../shared/companion/gatherRoute'
import { GATHER_NODES } from '../shared/gather'

describe('gatherRoute', () => {
  it('sorts by distance from given point', () => {
    const rows = gatherRoute(GATHER_NODES[0].x, GATHER_NODES[0].y, 3)
    expect(rows.length).toBe(3)
    expect(rows[0].dist).toBe(0)
    expect(rows[0].dist).toBeLessThanOrEqual(rows[1].dist)
  })
  it('bad coords give nearest-to-center route, bad limit empty', () => {
    expect(gatherRoute(NaN, 0, 2).length).toBe(2)
    expect(gatherRoute(0, 0, 0)).toEqual([])
  })
  it('text', () => { expect(gatherRouteText(0, 0, 1)).toContain('采') })
  it('extreme finite coords skip overflowed distances', () => {
    const rows = gatherRoute(1.5e308, 1.5e308, 3)
    expect(rows).toEqual([])
    expect(rows.every((r) => Number.isFinite(r.dist))).toBe(true)
  })
})
