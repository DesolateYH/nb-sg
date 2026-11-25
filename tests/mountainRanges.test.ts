import { describe, it, expect } from 'vitest'
import { PROVINCE_SIZE, ALL_PROVINCES, worldAt } from '../shared/world/worldBounds'
import {
  mountainRangeOf, altitudeAt, altitudeAtWorld, altitudeBandOf,
  nearestPass, climbCostBetween,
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
