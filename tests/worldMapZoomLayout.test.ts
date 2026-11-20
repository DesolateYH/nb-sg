import { describe, expect, it } from 'vitest'
import { worldMapZoomLayout } from '../client/ui/worldMapZoom'
import { worldMapLayout } from '../client/ui/worldMap'
import { MAP_W, MAP_H } from '../shared/constants'

describe('worldMapZoomLayout — 全屏地图缩放视口', () => {
  it('zoom=1 时视口就是整图', () => {
    const base = worldMapLayout(800, 600)
    const z = worldMapZoomLayout(base, 1, MAP_W / 2, MAP_H / 2)
    expect(z.wx0).toBeCloseTo(0)
    expect(z.wy0).toBeCloseTo(0)
    expect(z.span).toBeCloseTo(MAP_W)
  })

  it('zoom=2 时视口边长减半，中心对准焦点', () => {
    const base = worldMapLayout(800, 600)
    const z = worldMapZoomLayout(base, 2, 4800, 4800)
    expect(z.span).toBeCloseTo(MAP_W / 2)
    expect(z.wx0).toBeCloseTo(4800 - MAP_W / 4)
    expect(z.wy0).toBeCloseTo(4800 - MAP_H / 4)
  })

  it('焦点贴边时视口夹在图内，不越界', () => {
    const base = worldMapLayout(800, 600)
    const z = worldMapZoomLayout(base, 2, 0, 0)
    expect(z.wx0).toBeGreaterThanOrEqual(0)
    expect(z.wy0).toBeGreaterThanOrEqual(0)
    expect(z.wx0 + z.span).toBeLessThanOrEqual(MAP_W + 1e-6)
  })

  it('坏 zoom / 坏焦点退化成整图或安全默认', () => {
    const base = worldMapLayout(800, 600)
    const z = worldMapZoomLayout(base, NaN, 100, 100)
    expect(Number.isFinite(z.wx0) && Number.isFinite(z.span)).toBe(true)
    expect(worldMapZoomLayout(base, 0, 100, 100).span).toBeCloseTo(MAP_W)
  })
})
