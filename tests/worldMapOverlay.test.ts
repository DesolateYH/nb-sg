import { describe, it, expect } from 'vitest'
import {
  GREATER_W, GREATER_H, PROVINCE_SIZE, WORLD_CENTER, borderSegments,
} from '../shared/world/borderSegments'
import { LANDMARKS } from '../shared/world/landmarks'
import { WAYSTATIONS } from '../shared/waystation'
import {
  overlayPolygons, polygonById, polygonAt, zoomSteps, zoomStepAt,
  overlayViewport, worldToOverlay, overlayToWorld, inViewport,
  visiblePolygons, visibleGates, homeViewport, oldToWorld, overlayMarkers,
  scaleBar, zoomLegend, overlayLegend, labelLayout, auditOverlay,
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
      GREATER_W, PROVINCE_SIZE * 2, PROVINCE_SIZE, PROVINCE_SIZE / 2,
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

describe('worldMapOverlay 边界与畸形视口守门', () => {
  it('非有限 span 的视口在投影里一律拒绝，不产出 0/NaN 假坐标', () => {
    const inf = { wx0: 0, wy0: 0, span: Infinity }
    const nan = { wx0: 0, wy0: 0, span: NaN }
    expect(worldToOverlay(100, 200, inf)).toBeNull()
    expect(worldToOverlay(100, 200, nan)).toBeNull()
    expect(overlayToWorld(0.5, 0.5, inf)).toBeNull()
    expect(overlayToWorld(0.5, 0.5, nan)).toBeNull()
    expect(inViewport(100, 200, inf)).toBe(false)
  })

  it('非有限 wx0/wy0 的视口让可见集合退化为空，不抛出也不画满', () => {
    expect(visiblePolygons({ wx0: NaN, wy0: 0, span: PROVINCE_SIZE })).toEqual([])
    expect(visibleGates({ wx0: 0, wy0: Infinity, span: PROVINCE_SIZE })).toEqual([])
    expect(visiblePolygons({ wx0: 0, wy0: 0, span: -1 })).toEqual([])
  })

  it('有限但超大的焦点被夹到世界边缘，退化视口不越界', () => {
    const huge = overlayViewport(2, 1e308, -1e308)
    expect(huge.wx0).toBe(GREATER_W - PROVINCE_SIZE)
    expect(huge.wy0).toBe(0)
    expect(huge.wx0 + huge.span).toBeLessThanOrEqual(GREATER_W)
  })

  it('零跨度与空视口对象不会让投影除零或抛错', () => {
    expect(worldToOverlay(1, 2, { wx0: 0, wy0: 0, span: 0 })).toBeNull()
    expect(overlayToWorld(1, 2, { wx0: 0, wy0: 0, span: -5 })).toBeNull()
    expect(worldToOverlay(1, 2, null as never)).toBeNull()
    expect(polygonAt(Infinity, 0)).toBeNull()
  })

  it('有限操作数溢出成 Infinity 的投影结果一律拒绝，不放行坏坐标', () => {
    const home = homeViewport()
    expect(overlayToWorld(1e308, 0.5, home)).toBeNull()
    expect(overlayToWorld(0.5, -1e308, home)).toBeNull()
    expect(worldToOverlay(1e308, 0, { wx0: 0, wy0: 0, span: 1e-308 })).toBeNull()
  })
})

describe('worldMapOverlay 接入既有世界数据', () => {
  it('旧图坐标映射到中州全域坐标，坏坐标返回 null', () => {
    expect(oldToWorld(4800, 4800)).toEqual(WORLD_CENTER)
    expect(oldToWorld(0, 0)).toEqual({ x: PROVINCE_SIZE, y: PROVINCE_SIZE })
    expect(oldToWorld(NaN, 100)).toBeNull()
    expect(oldToWorld(PROVINCE_SIZE, 100)).toBeNull()
  })

  it('全图叠层把地标、驿站、关隘一起摆进世界坐标', () => {
    const marks = overlayMarkers(homeViewport())
    expect(marks).toHaveLength(LANDMARKS.length + WAYSTATIONS.length + borderSegments().length)
    expect(marks.find((m) => m.name === '望竹台')?.kind).toBe('landmark')
    expect(marks.find((m) => m.name === '中心村驿')?.kind).toBe('waystation')
    expect(marks.find((m) => m.kind === 'gate')?.id).toMatch(/^[vh]-r\d-c\d$/)
    expect(marks.every((m) => inViewport(m.x, m.y, homeViewport()))).toBe(true)
  })

  it('放大到中州时只剩本地图元与贴边关隘，远方图元被裁掉', () => {
    const v = overlayViewport(2, WORLD_CENTER.x, WORLD_CENTER.y)
    const marks = overlayMarkers(v)
    expect(marks.length).toBeLessThan(LANDMARKS.length + WAYSTATIONS.length + borderSegments().length)
    expect(marks.some((m) => m.kind === 'landmark')).toBe(true)
    expect(marks.some((m) => m.kind === 'waystation')).toBe(true)
    expect(marks.every((m) => inViewport(m.x, m.y, v))).toBe(true)
  })
})

describe('worldMapOverlay 呈现层派生数据', () => {
  it('比例尺挑不超过 120px 的最大整档，放大后换更小档', () => {
    const home = scaleBar(homeViewport(), 800)!
    expect(home.world).toBeGreaterThan(0)
    expect(home.px).toBeLessThanOrEqual(120)
    expect(home.text).toContain(String(home.world))
    const zoomed = scaleBar(overlayViewport(2, WORLD_CENTER.x, WORLD_CENTER.y), 800)!
    expect(zoomed.world).toBeLessThan(home.world)
    expect(zoomed.px).toBeLessThanOrEqual(120)
    expect(scaleBar(homeViewport(), NaN)).toBeNull()
    expect(scaleBar(null as never, 800)).toBeNull()
  })

  it('缩放图例与图元图例直接从既有表派生', () => {
    expect(zoomLegend().map((r) => r.label)).toEqual(['九域全图', '两域', '一域', '关隘'])
    expect(overlayLegend()).toEqual([
      { kind: 'landmark', label: '地标', count: LANDMARKS.length },
      { kind: 'waystation', label: '驿站', count: WAYSTATIONS.length },
      { kind: 'gate', label: '关隘', count: borderSegments().length },
    ])
  })

  it('标签避让：同处图元拿不同偏移，远处图元都用默认偏移', () => {
    const v = homeViewport()
    const mk = (id: string, x: number, y: number) => ({ id, name: id, kind: 'landmark' as const, x, y })
    const overlap = labelLayout([
      mk('a', WORLD_CENTER.x, WORLD_CENTER.y),
      mk('b', WORLD_CENTER.x, WORLD_CENTER.y),
    ], v)
    expect(overlap).toHaveLength(2)
    expect([overlap[0].dx, overlap[0].dy]).not.toEqual([overlap[1].dx, overlap[1].dy])
    const apart = labelLayout([
      mk('c', 1000, 1000), mk('d', 20000, 20000),
    ], v)
    expect(apart.map((p) => [p.dx, p.dy])).toEqual([[0, -14], [0, -14]])
    expect(apart[0].nx).toBeCloseTo(1000 / GREATER_W)
    expect(labelLayout([], v)).toEqual([])
  })
})

describe('worldMapOverlay 结构不变量审计', () => {
  it('auditOverlay 报告九域/四档/图元齐全且全部自洽', () => {
    const a = auditOverlay()
    expect(a.polygons).toBe(9)
    expect(a.zoomSteps).toBe(4)
    expect(a.markers).toBe(LANDMARKS.length + WAYSTATIONS.length + borderSegments().length)
    expect(a.uniquePolygonIds).toBe(9)
    expect(a.uniqueMarkerIds).toBe(a.markers)
    expect(a.cornersInWorld).toBe(true)
    expect(a.centersMatch).toBe(true)
    expect(a.zoomsDecreasing).toBe(true)
    expect(a.markersInWorld).toBe(true)
    expect(a.ok).toBe(true)
  })

  it('审计确定：重复调用逐字段一致，多边形深冻结不可篡改', () => {
    expect(auditOverlay()).toEqual(auditOverlay())
    const polys = overlayPolygons()
    const before = JSON.stringify(auditOverlay())
    expect(Object.isFrozen(polys)).toBe(true)
    expect(Object.isFrozen(polys[0])).toBe(true)
    expect(Object.isFrozen(polys[0].corners)).toBe(true)
    expect(JSON.stringify(auditOverlay())).toBe(before)
  })
})
