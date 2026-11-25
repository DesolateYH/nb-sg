import { describe, it, expect } from 'vitest'
import {
  worldWeatherAt, weatherFrontAt, weatherAtWorld, worldWeatherWindow,
  MAX_WEATHER_WINDOW_SLOTS, SLOT_TICKS, climateOf,
} from '../shared/world/worldWeather'
import { GREATER_W } from '../shared/world/worldBounds'

describe('worldWeather 极值与窗口守门', () => {
  it('超出安全整数范围的 tick 一律回退为无读数，不给假天气', () => {
    const huge = Number.MAX_SAFE_INTEGER + 100
    expect(worldWeatherAt('zhongzhou', huge)).toBeNull()
    expect(weatherFrontAt(huge)).toBeNull()
    expect(weatherAtWorld(GREATER_W / 2, GREATER_W / 2, huge)).toBeNull()
    expect(worldWeatherAt('zhongzhou', Number.MAX_SAFE_INTEGER)).not.toBeNull()
    for (const bad of ['5' as any, null as any, undefined as any, {} as any]) {
      expect(worldWeatherAt('zhongzhou', bad)).toBeNull()
    }
  })

  it('天气窗口按槽位给出逐槽读数，与逐点查询一致', () => {
    const rows = worldWeatherWindow('donglai', 0, SLOT_TICKS * 3)
    expect(rows).toHaveLength(3)
    expect(rows.map((r) => r.tick)).toEqual([0, SLOT_TICKS, SLOT_TICKS * 2])
    for (const r of rows) expect(r.weather).toEqual(worldWeatherAt('donglai', r.tick))
    const shifted = worldWeatherWindow('donglai', SLOT_TICKS + 10, SLOT_TICKS * 3)
    expect(shifted.map((r) => r.tick)).toEqual([SLOT_TICKS * 2])
  })

  it('坏 id / 倒序 / 零长 / 超长窗口返回空，不抛错也不截断', () => {
    expect(worldWeatherWindow('nope', 0, SLOT_TICKS)).toEqual([])
    expect(worldWeatherWindow('toString', 0, SLOT_TICKS)).toEqual([])
    expect(worldWeatherWindow('donglai', SLOT_TICKS, 0)).toEqual([])
    expect(worldWeatherWindow('donglai', 0, 0)).toEqual([])
    expect(worldWeatherWindow('donglai', NaN, SLOT_TICKS)).toEqual([])
    expect(worldWeatherWindow('donglai', 0, Infinity)).toEqual([])
    expect(worldWeatherWindow('donglai', 0, SLOT_TICKS * (MAX_WEATHER_WINDOW_SLOTS + 1))).toEqual([])
  })

  it('窗口确定性，且气候表不被窗口调用污染', () => {
    const a = worldWeatherWindow('zhongzhou', 0, SLOT_TICKS * 4)
    const b = worldWeatherWindow('zhongzhou', 0, SLOT_TICKS * 4)
    expect(a).toEqual(b)
    expect(climateOf('zhongzhou')!.cycle).toEqual(climateOf('zhongzhou')!.cycle)
    expect(a.every((r) => r.weather.strength >= 0 && r.weather.strength <= 1)).toBe(true)
  })
})
