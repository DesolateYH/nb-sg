import { describe, it, expect } from 'vitest'
import {
  climateOf, worldWeatherAt, weatherFrontAt, weatherAtWorld,
  WORLD_WEATHER_SLOTS, SLOT_TICKS, FRONT_PERIOD_TICKS,
} from '../shared/world/worldWeather'
import { ALL_PROVINCES, GREATER_W } from '../shared/world/worldBounds'
import { WEATHER_IDS } from '../shared/weather'
import { TICK_RATE } from '../shared/constants'

describe('worldWeather 九域全域气候核心', () => {
  it('九域各有气候定义，未知 id 与原型键查不到', () => {
    for (const id of ALL_PROVINCES) {
      const c = climateOf(id)!
      expect(c.id).toBe(id)
      expect(c.name.length).toBeGreaterThan(0)
      expect(c.cycle).toHaveLength(WORLD_WEATHER_SLOTS)
      expect(c.cycle.every((w) => WEATHER_IDS.includes(w))).toBe(true)
      expect(Number.isFinite(c.phase) && Number.isFinite(c.periodMul)).toBe(true)
    }
    expect(climateOf('nope')).toBeNull()
    expect(climateOf('toString')).toBeNull()
    expect(climateOf('')).toBeNull()
  })

  it('全域天气确定、读数有限、坏 tick 不查', () => {
    for (const id of ALL_PROVINCES) {
      const w = worldWeatherAt(id, 946)!
      expect(w.province).toBe(id)
      expect(WEATHER_IDS).toContain(w.id)
      expect(w.strength).toBeGreaterThanOrEqual(0)
      expect(w.strength).toBeLessThanOrEqual(1)
      expect(worldWeatherAt(id, 946)).toEqual(w)
    }
    for (const bad of [-1, NaN, Infinity, -Infinity, 1.5]) {
      expect(worldWeatherAt('zhongzhou', bad)).toBeNull()
    }
    expect(worldWeatherAt('nope', 0)).toBeNull()
  })

  it('每域在周期第 5 槽落自己的偏向天气，同 tick 各域不全相同', () => {
    // slot 4 的中点：phase + tick = 4*SLOT_TICKS + SLOT_TICKS/2
    const donglaiPhase = climateOf('donglai')!.phase
    const tick = 4 * SLOT_TICKS + SLOT_TICKS / 2 - donglaiPhase
    expect(worldWeatherAt('donglai', tick)!.id).toBe('rain')
    expect(worldWeatherAt('donglai', tick)!.strength).toBe(1)
    expect(worldWeatherAt('beimo', tick)!.id).not.toBe('rain')
    const ids = new Set(ALL_PROVINCES.map((id) => worldWeatherAt(id, 946)!.id))
    expect(ids.size).toBeGreaterThan(1)
  })

  it('锋面随 tick 自西向东移动，越过周期换 id，坏 tick 不查', () => {
    const f0 = weatherFrontAt(0)!
    const f1 = weatherFrontAt(TICK_RATE * 60)!
    expect(f0.id).toBe('front-0')
    expect(f1.x).toBeGreaterThan(f0.x)
    expect(f1.x).toBeCloseTo(GREATER_W / 4, 5)
    expect(WEATHER_IDS).toContain(f0.weather)
    expect(f0.width).toBeGreaterThan(0)
    expect(weatherFrontAt(0)).toEqual(f0)
    expect(weatherFrontAt(FRONT_PERIOD_TICKS)!.id).toBe('front-1')
    for (const bad of [-1, NaN, Infinity, 0.5]) expect(weatherFrontAt(bad)).toBeNull()
  })

  it('世界坐标入口按域取底天气，锋面带内覆盖、域外与坏坐标不查', () => {
    const base = worldWeatherAt('zhongzhou', 0)
    expect(weatherAtWorld(GREATER_W / 2, GREATER_W / 2, 0)).toEqual(base)
    const frontTick = FRONT_PERIOD_TICKS / 2
    const covered = weatherAtWorld(GREATER_W / 2, GREATER_W / 2, frontTick)!
    expect(covered.id).toBe('rain')
    expect(covered.strength).toBeGreaterThan(0)
    expect(covered.province).toBe('zhongzhou')
    expect(weatherAtWorld(-1, 0, 0)).toBeNull()
    expect(weatherAtWorld(GREATER_W + 1, 0, 0)).toBeNull()
    expect(weatherAtWorld(NaN, 0, 0)).toBeNull()
    expect(weatherAtWorld(0, 0, NaN)).toBeNull()
  })

  it('气候表共享数据只读，调用方改不动周期', () => {
    const c = climateOf('zhongzhou')!
    const cycle = c.cycle
    expect(Object.isFrozen(cycle)).toBe(true)
    expect(() => { (cycle as any)[0] = 'dust' }).toThrow()
    expect(climateOf('zhongzhou')!.cycle).toEqual(cycle)
  })
})
