import { describe, it, expect } from 'vitest'
import {
  PROVINCE_SIZE, ALL_PROVINCES, worldAt, provinceContentCounts,
  worldLandmarks, worldWaystations,
} from '../shared/world/worldBounds'
import { regionOf } from '../shared/world/regions'
import {
  mountainRangeOf, altitudeAt, altitudeAtWorld, altitudeBandOf,
  nearestPass, climbCostBetween, elevationProfile, rangeBounds, passById,
  mountainPassAnchors, mountainProvinceSummary,
} from '../shared/world/mountainRanges'

describe('mountainRanges 九域山脊核心', () => {
  it('九域各有一条确定性山脊，含山口与雪线；未知 id 不查到原型链', () => {
    for (const id of ALL_PROVINCES) {
      const range = mountainRangeOf(id)!
      expect(range.ridge.length).toBeGreaterThanOrEqual(3)
      expect(range.passes.length).toBeGreaterThanOrEqual(2)
      expect(Number.isFinite(range.snowLine)).toBe(true)
      expect(mountainRangeOf(id)).toEqual(range)
    }
    expect(mountainRangeOf('nope')).toBeNull()
    expect(mountainRangeOf('toString')).toBeNull()
    expect(mountainRangeOf('')).toBeNull()
  })

  it('脊线上海拔显著高于山脚，越界与非有限读数返回 null', () => {
    const range = mountainRangeOf('zhongzhou')!
    const peak = range.ridge[Math.floor(range.ridge.length / 2)]
    expect(altitudeAt('zhongzhou', peak.x, peak.y)).toBeGreaterThan(2_000)
    expect(altitudeAt('zhongzhou', 0, 0)).toBe(0)
    expect(altitudeAt('zhongzhou', -1, 100)).toBeNull()
    expect(altitudeAt('zhongzhou', PROVINCE_SIZE + 1, 100)).toBeNull()
    expect(altitudeAt('zhongzhou', NaN, 100)).toBeNull()
    expect(altitudeAt('zhongzhou', 100, Infinity)).toBeNull()
    expect(altitudeAt('nope', 100, 100)).toBeNull()
  })

  it('高度带用该域雪线切分，恰好等于雪线算雪带', () => {
    const snow = mountainRangeOf('zhongzhou')!.snowLine
    expect(altitudeBandOf('zhongzhou', 0)).toBe('foot')
    expect(altitudeBandOf('zhongzhou', 600)).toBe('slope')
    expect(altitudeBandOf('zhongzhou', snow - 1)).toBe('highland')
    expect(altitudeBandOf('zhongzhou', snow)).toBe('snow')
    expect(altitudeBandOf('zhongzhou', NaN)).toBe('foot')
    expect(altitudeBandOf('nope', 9999)).toBe('foot')
  })

  it('山口在锚点附近可查，远处或无输入返回 null', () => {
    const pass = mountainRangeOf('zhongzhou')!.passes[0]
    expect(nearestPass('zhongzhou', pass.x, pass.y)?.id).toBe(pass.id)
    expect(nearestPass('zhongzhou', pass.x + pass.width + 1, pass.y)).toBeNull()
    expect(nearestPass('zhongzhou', NaN, pass.y)).toBeNull()
    expect(nearestPass('nope', pass.x, pass.y)).toBeNull()
  })

  it('攀登消耗随海拔上升，同点为零，坏输入与域外段返回 null', () => {
    const range = mountainRangeOf('zhongzhou')!
    const peak = range.ridge[Math.floor(range.ridge.length / 2)]
    const flat = climbCostBetween('zhongzhou', 0, 0, 100, 0)!
    const uphill = climbCostBetween('zhongzhou', 0, 0, peak.x, peak.y)!
    expect(flat).toBeGreaterThan(0)
    expect(uphill).toBeGreaterThan(flat)
    expect(climbCostBetween('zhongzhou', 100, 100, 100, 100)).toBe(0)
    expect(climbCostBetween('zhongzhou', -10, 0, 10, 0)).toBeNull()
    expect(climbCostBetween('zhongzhou', 0, 0, NaN, 0)).toBeNull()
    expect(climbCostBetween('nope', 0, 0, 10, 0)).toBeNull()
  })

  it('山脉数据深度只读，调用方改不动共享脊点', () => {
    const range = mountainRangeOf('zhongzhou')!
    const point = range.ridge[0]
    const before = altitudeAt('zhongzhou', point.x, point.y)
    expect(Object.isFrozen(point)).toBe(true)
    expect(() => { (point as any).altitude = 1e9 }).toThrow()
    expect(altitudeAt('zhongzhou', point.x, point.y)).toBe(before)
    expect(mountainRangeOf('zhongzhou')!.ridge[0].altitude).toBe(point.altitude)
  })

  it('世界坐标入口复用坐标系换算，与局部入口一致', () => {
    const local = { x: 1234, y: 4321 }
    const world = worldAt('zhongzhou', local.x, local.y)!
    expect(altitudeAtWorld(world.x, world.y)).toBe(altitudeAt('zhongzhou', local.x, local.y))
    expect(altitudeAtWorld(-1, -1)).toBeNull()
    expect(altitudeAtWorld(NaN, 0)).toBeNull()
  })
})

describe('mountainRanges 边界与极值守门', () => {
  it('elevationProfile 按采样数给出端点与中间海拔，坏采样数/坏段返回 null', () => {
    const profile = elevationProfile('zhongzhou', 0, 0, 100, 0, 5)!
    expect(profile).toHaveLength(5)
    expect(profile[0]).toBe(altitudeAt('zhongzhou', 0, 0))
    expect(profile[4]).toBe(altitudeAt('zhongzhou', 100, 0))
    expect(profile.every(Number.isFinite)).toBe(true)
    for (const bad of [0, 1, 2.5, 65, NaN, Infinity]) {
      expect(elevationProfile('zhongzhou', 0, 0, 100, 0, bad)).toBeNull()
    }
    expect(elevationProfile('zhongzhou', NaN, 0, 100, 0)).toBeNull()
    expect(elevationProfile('nope', 0, 0, 100, 0)).toBeNull()
  })

  it('rangeBounds 覆盖全部脊点且夹在域内，未知域返回 null', () => {
    const range = mountainRangeOf('donglai')!
    const bounds = rangeBounds('donglai')!
    for (const p of range.ridge) {
      expect(p.x).toBeGreaterThanOrEqual(bounds.minX)
      expect(p.x).toBeLessThanOrEqual(bounds.maxX)
      expect(p.y).toBeGreaterThanOrEqual(bounds.minY)
      expect(p.y).toBeLessThanOrEqual(bounds.maxY)
    }
    expect(bounds.minX).toBeGreaterThanOrEqual(0)
    expect(bounds.maxY).toBeLessThanOrEqual(PROVINCE_SIZE)
    expect(rangeBounds('nope')).toBeNull()
  })

  it('passById 只读副本，原型键与未知 id 查不到', () => {
    const pass = mountainRangeOf('zhongzhou')!.passes[0]
    expect(passById('zhongzhou', pass.id)).toEqual(pass)
    expect(passById('zhongzhou', 'toString')).toBeNull()
    expect(passById('zhongzhou', '')).toBeNull()
    expect(passById('nope', pass.id)).toBeNull()
  })

  it('边界坐标仍可读，极大与无穷读数一律拒绝', () => {
    expect(typeof altitudeAt('zhongzhou', PROVINCE_SIZE, PROVINCE_SIZE)).toBe('number')
    expect(altitudeAt('zhongzhou', 1e308, 0)).toBeNull()
    expect(altitudeAt('zhongzhou', -Infinity, 0)).toBeNull()
    expect(climbCostBetween('zhongzhou', 0, 0, 1e308, 0)).toBeNull()
    expect(climbCostBetween('zhongzhou', 0, -Infinity, 10, 0)).toBeNull()
  })
})

describe('mountainRanges 与既有世界数据集成', () => {
  it('每个山口锚点都能换算到世界坐标，地带与邻近锚点都来自既有表', () => {
    const anchors = mountainPassAnchors()
    expect(anchors).toHaveLength(18)
    const landmarkIds = new Set(worldLandmarks().map((a) => a.id))
    const waystationIds = new Set(worldWaystations().map((a) => a.id))
    for (const a of anchors) {
      expect(ALL_PROVINCES).toContain(a.province)
      expect(Number.isFinite(a.x) && Number.isFinite(a.y)).toBe(true)
      expect(worldAt(a.province, a.pass.x, a.pass.y)).toEqual({ x: a.x, y: a.y })
      expect(a.band === null || regionOf(a.band) !== null).toBe(true)
      expect(a.landmarkId === null || landmarkIds.has(a.landmarkId)).toBe(true)
      expect(a.waystationId === null || waystationIds.has(a.waystationId)).toBe(true)
    }
    expect(mountainPassAnchors()).toEqual(anchors)
  })

  it('九域汇总的行数、山口数与内容普查与既有表逐行对齐', () => {
    const rows = mountainProvinceSummary()
    const census = provinceContentCounts()
    expect(rows).toHaveLength(9)
    for (let i = 0; i < rows.length; i++) {
      const row = rows[i]
      expect(row.province).toBe(ALL_PROVINCES[i])
      expect(row.passCount).toBe(2)
      expect(row.name).toBe(mountainRangeOf(row.province)!.name)
      expect(Number.isFinite(row.snowLine) && Number.isFinite(row.ridgeSpan)).toBe(true)
      expect(row.landmarks).toBe(census[i].landmarks)
      expect(row.waystations).toBe(census[i].waystations)
      expect(row.towns).toBe(census[i].towns)
    }
    expect(mountainProvinceSummary()).toEqual(rows)
  })
})
