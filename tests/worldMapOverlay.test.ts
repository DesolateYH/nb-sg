import { describe, it, expect } from 'vitest'
import {
  GREATER_W, GREATER_H, PROVINCE_SIZE, WORLD_CENTER, borderSegments,
} from '../shared/world/borderSegments'
import {
  overlayPolygons, polygonById, polygonAt, zoomSteps, zoomStepAt,
  overlayViewport, worldToOverlay, overlayToWorld, inViewport,
  visiblePolygons, visibleGates, homeViewport,
} from '../shared/world/worldMapOverlay'

describe('worldMapOverlay 全域多边形', () => {
  it('九域各一块四边形，中心与格索引一致', () => {
    const ps = overlayPolygons()
    expect(ps).toHaveLength(9)
    expect(ps[0].corners).toHaveLength(4)
    const zhongzhou = ps.find((p) => p.name === '中州')!
    expect(zhongzhou.id).toBe('r1c1')
    expect(zhongzhou.center).toEqual(WORLD_CENTER)
    expect(zhongzhou.corners[0]).toEqual({ x: PROVINCE_SIZE, y: PROVINCE_SIZE })
    expect(ps.every((p) => p.corners.length === 4)).toBe(true)
  })

  it('polygonAt 全域坐标落在对应域，越界与坏坐标返回 null', () => {
    expect(polygonAt(WORLD_CENTER.x, WORLD_CENTER.y)?.name).toBe('中州')
    expect(polygonAt(0, 0)?.name).toBe('北漠')
    expect(polygonAt(GREATER_W - 1, GREATER_H - 1)?.name).toBe('南疆')
    expect(polygonAt(GREATER_W, GREATER_H)).toBeNull()
    expect(polygonAt(NaN, 100)).toBeNull()
  })

  it('polygonById 拒绝原型链键与未知键', () => {
    expect(polygonById('r1c1')?.name).toBe('中州')
    expect(polygonById('toString')).toBeNull()
    expect(polygonById('constructor')).toBeNull()
    expect(polygonById('nope')).toBeNull()
  })
})

describe('worldMapOverlay 缩放档与视口', () => {
  it('四档 span 逐级减半，档位坏值退化全图/夹到端点', () => {
    expect(zoomSteps().map((s) => s.span)).toEqual([
      GREATER_W, PROVINCE_SIZE * 3, PROVINCE_SIZE, PROVINCE_SIZE / 2,
    ])
    expect(zoomStepAt(NaN).level).toBe(0)
    expect(zoomStepAt(-5).level).toBe(0)
    expect(zoomStepAt(99).level).toBe(3)
    expect(zoomStepAt(2.9).level).toBe(2)
  })

  it('全图视口覆盖全域，一域视口聚焦中州且夹在世界内', () => {
    const home = homeViewport()
    expect(home).toEqual({ wx0: 0, wy0: 0, span: GREATER_W })
    const v = overlayViewport(2, WORLD_CENTER.x, WORLD_CENTER.y)
    expect(v.span).toBe(PROVINCE_SIZE)
    expect(v.wx0).toBe(PROVINCE_SIZE)
    expect(v.wy0).toBe(PROVINCE_SIZE)
  })

  it('焦点贴边视口不越界，坏焦点落世界中心', () => {
    const edge = overlayViewport(2, 0, 0)
    expect(edge.wx0).toBeGreaterThanOrEqual(0)
    expect(edge.wy0).toBeGreaterThanOrEqual(0)
    expect(edge.wx0 + edge.span).toBeLessThanOrEqual(GREATER_W)
    const bad = overlayViewport(2, NaN, Infinity)
    expect(bad).toEqual({ wx0: PROVINCE_SIZE, wy0: PROVINCE_SIZE, span: PROVINCE_SIZE })
  })

  it('worldToOverlay 与 overlayToWorld 互逆，中心投到 0.5', () => {
    const v = homeViewport()
    expect(worldToOverlay(WORLD_CENTER.x, WORLD_CENTER.y, v)).toEqual({ x: 0.5, y: 0.5 })
    const p = overlayToWorld(0.25, 0.75, v)!
    expect(worldToOverlay(p.x, p.y, v)).toEqual({ x: 0.25, y: 0.75 })
    expect(worldToOverlay(NaN, 10, v)).toBeNull()
    expect(overlayToWorld(0.5, 0.5, null as never)).toBeNull()
  })

  it('visiblePolygons / visibleGates 只返回视口内的图元', () => {
    const home = homeViewport()
    expect(visiblePolygons(home)).toHaveLength(9)
    expect(visibleGates(home)).toHaveLength(borderSegments().length)
    const v = overlayViewport(2, WORLD_CENTER.x, WORLD_CENTER.y)
    expect(visiblePolygons(v).map((p) => p.name)).toEqual(['中州'])
    const gates = visibleGates(v)
    expect(gates).toHaveLength(2)
    expect(gates.every((s) => inViewport(s.gate.x, s.gate.y, v))).toBe(true)
  })
})
