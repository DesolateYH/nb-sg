import { describe, it, expect } from 'vitest'
import { clampToRange } from '../shared/aim'
import {
  normalizeAimMap,
  aimDistance,
  aimLanding,
  aimLandingInBounds,
  aimUnit,
  aimWithinRange,
  aimLandingInfo,
} from '../shared/aimFuzz'
import type { MapDef } from '../shared/map'

const MAP = { width: 9600, height: 9600 } as MapDef

describe('aimFuzz R1 溢出安全距离与落点包装', () => {
  it('aimDistance 常规值精确、坏分量归零、超大值不溢出', () => {
    expect(aimDistance(3, 4)).toBe(5)
    expect(aimDistance(0, 0)).toBe(0)
    expect(aimDistance(NaN, 1)).toBe(0)
    expect(aimDistance(Infinity, 1)).toBe(0)
    const huge = aimDistance(1e308, 1e308)
    expect(Number.isFinite(huge)).toBe(true)
    expect(huge).toBeGreaterThan(1e308)
    expect(huge).toBeLessThanOrEqual(Number.MAX_VALUE)
  })

  it('normalizeAimMap 坏尺寸退 9600，正常尺寸原样保留', () => {
    expect(normalizeAimMap(MAP)).toEqual({ width: 9600, height: 9600 })
    expect(normalizeAimMap(null)).toEqual({ width: 9600, height: 9600 })
    expect(normalizeAimMap({ width: NaN, height: -1 }))
      .toEqual({ width: 9600, height: 9600 })
  })

  it('aimLanding 委托权威夹取，坏 map 不产 NaN', () => {
    expect(aimLanding(MAP, 4800, 4800, 0, 200, 5000, 4800))
      .toEqual({ x: 5000, y: 4800 })
    expect(aimLanding(null, 4800, 4800, 0, 200, 1e9, 1e9))
      .toEqual(clampToRange(MAP, 4800, 4800, 0, 200, 1e9, 1e9))
    expect(aimLandingInBounds(MAP, aimLanding(null, 4800, 4800, 0, 200, NaN, 5)))
      .toBe(true)
  })

  it('aimLandingInBounds 拒非有限点与坏点，边界算在内', () => {
    expect(aimLandingInBounds(MAP, { x: 0, y: 9600 })).toBe(true)
    expect(aimLandingInBounds(MAP, { x: NaN, y: 1 })).toBe(false)
    expect(aimLandingInBounds(MAP, null)).toBe(false)
    expect(aimLandingInBounds(MAP, { x: 9601, y: 1 })).toBe(false)
  })
})

describe('aimFuzz R2 边界/极值/守门', () => {
  it('aimUnit 单位向量：常规精确、零向量/坏值归零、超大不 NaN', () => {
    expect(aimUnit(3, 4)).toEqual({ x: 0.6, y: 0.8 })
    expect(aimUnit(0, 0)).toEqual({ x: 0, y: 0 })
    expect(aimUnit(NaN, 1)).toEqual({ x: 0, y: 0 })
    const u = aimUnit(1e308, 1e308)
    expect(Number.isFinite(u.x)).toBe(true)
    expect(Math.abs(Math.hypot(u.x, u.y) - 1)).toBeLessThan(1e-12)
  })

  it('aimWithinRange 边界含等号，坏射程/坏坐标关门', () => {
    expect(aimWithinRange(3, 4, 5)).toBe(true)
    expect(aimWithinRange(3, 4, 4.999)).toBe(false)
    expect(aimWithinRange(NaN, 1, 5)).toBe(false)
    expect(aimWithinRange(1, 1, NaN)).toBe(false)
    expect(aimWithinRange(1, 1, -1)).toBe(false)
  })

  it('aimLandingInfo 给出是否超程/是否出界，坏输入仍有限', () => {
    const info = aimLandingInfo(MAP, 4800, 4800, 0, 200, 6000, 4800)
    expect(info.point).toEqual({ x: 5000, y: 4800 })
    expect(info.rangeLimited).toBe(true)
    expect(info.inBounds).toBe(true)
    const far = aimLandingInfo(MAP, 4800, 4800, 0, 200, 1e308, 1e308)
    expect(far.inBounds).toBe(true)
    expect(Number.isFinite(far.point.x)).toBe(true)
  })
})
