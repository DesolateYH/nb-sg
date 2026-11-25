import { describe, it, expect } from 'vitest'
import { clampToRange } from '../shared/aim'
import {
  normalizeAimMap,
  aimDistance,
  aimLanding,
  aimLandingInBounds,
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
