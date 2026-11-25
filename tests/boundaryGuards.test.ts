import { describe, it, expect } from 'vitest'
import {
  worldPointOf, safeWorldAt, safeProvinceAt, safeAltitudeAt,
  safeWorldWeatherAt, clampLocal, edgeCategory,
} from '../shared/world/boundaryGuards'
import {
  ALL_PROVINCES, PROVINCE_SIZE, GREATER_W, worldAt, provinceAt, worldInBounds,
} from '../shared/world/worldBounds'
import { altitudeAt } from '../shared/world/mountainRanges'
import { weatherAtWorld } from '../shared/world/worldWeather'

describe('boundaryGuards 全域坐标守门核心', () => {
  it('世界点只认自有有限坐标，类型混淆与原型链不通过', () => {
    expect(worldPointOf({ x: 1.5, y: -2 })).toEqual({ x: 1.5, y: -2 })
    for (const bad of [null, undefined, 42, 'x', {}, { x: NaN, y: 1 },
      { x: 1, y: Infinity }, { x: 1n, y: 2 }, Object.create({ x: 1, y: 2 })]) {
      expect(worldPointOf(bad)).toBeNull()
    }
  })

  it('安全换算与底层函数逐位一致，坏域 / 坏局部坐标不查', () => {
    for (const id of ALL_PROVINCES) {
      expect(safeWorldAt(id, 1234, 4321)).toEqual(worldAt(id, 1234, 4321))
      expect(safeAltitudeAt(id, 1234, 4321)).toEqual(altitudeAt(id, 1234, 4321))
    }
    for (const bad of ['nope', 'toString', '', null]) {
      expect(safeWorldAt(bad as any, 1, 1)).toBeNull()
      expect(safeAltitudeAt(bad as any, 1, 1)).toBeNull()
    }
    for (const bad of [NaN, Infinity, -1, PROVINCE_SIZE + 1]) {
      expect(safeWorldAt('zhongzhou', bad, 1)).toBeNull()
      expect(safeAltitudeAt('zhongzhou', 1, bad)).toBeNull()
    }
  })

  it('安全反查与天气入口拒绝界外与非有限，界内逐位一致', () => {
    for (const [x, y] of [[4800, 4800], [0, 0], [GREATER_W, GREATER_W]] as const) {
      expect(safeProvinceAt(x, y)).toBe(provinceAt(x, y))
      expect(safeWorldWeatherAt(x, y, 946)).toEqual(weatherAtWorld(x, y, 946))
    }
    for (const bad of [NaN, Infinity, -1, GREATER_W + 1]) {
      expect(safeProvinceAt(bad, 0)).toBeNull()
      expect(safeWorldWeatherAt(0, bad, 946)).toBeNull()
    }
    for (const bad of [NaN, Infinity, -1, Number.MAX_SAFE_INTEGER + 1, 1.5]) {
      expect(safeWorldWeatherAt(0, 0, bad)).toBeNull()
    }
  })

  it('局部坐标夹取有界且坏读数不查，边界分类四态可读', () => {
    expect(clampLocal(-10, PROVINCE_SIZE + 10)).toEqual({ lx: 0, ly: PROVINCE_SIZE })
    expect(clampLocal(1234, 4321)).toEqual({ lx: 1234, ly: 4321 })
    expect(clampLocal(NaN, 1)).toBeNull()
    expect(clampLocal(1, Infinity)).toBeNull()
    expect(edgeCategory(4800, 4800)).toBe('inside')
    expect(edgeCategory(0, 4800)).toBe('edge')
    expect(edgeCategory(GREATER_W + 1, 0)).toBe('outside')
    expect(edgeCategory(NaN, 0)).toBe('invalid')
    expect(worldInBounds(0, 0)).toBe(true)
  })

  it('所有入口只读数据，返回值是副本不污染后续调用', () => {
    const p = worldPointOf({ x: 1, y: 2 })!
    ;(p as any).x = 999
    expect(worldPointOf({ x: 1, y: 2 })).toEqual({ x: 1, y: 2 })
    const c = clampLocal(-1, -1)!
    ;(c as any).lx = 999
    expect(clampLocal(-1, -1)).toEqual({ lx: 0, ly: 0 })
  })
})
