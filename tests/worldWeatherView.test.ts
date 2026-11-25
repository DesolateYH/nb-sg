import { describe, it, expect } from 'vitest'
import {
  weatherLabel, weatherStrengthText, weatherLegendRows, weatherForecastText,
  weatherFrontMark, worldWeatherHeadline,
} from '../shared/world/worldWeatherView'
import { ALL_PROVINCES } from '../shared/world/worldBounds'
import { WEATHER_IDS } from '../shared/weather'
import { SLOT_TICKS, FRONT_PERIOD_TICKS } from '../shared/world/worldWeather'
import { worldWeatherSeason } from '../shared/world/worldWeatherIntegration'

describe('worldWeatherView 全域气候呈现层', () => {
  it('四种天气都有中文名，未知 id 与原型链键不泄漏', () => {
    for (const id of WEATHER_IDS) expect(weatherLabel(id).length).toBeGreaterThan(0)
    for (const bad of ['nope', 'toString', '', null]) expect(weatherLabel(bad as any)).toBe('')
  })

  it('强度读数分档，坏读数退到「无」', () => {
    expect(weatherStrengthText(0)).toBe('无')
    expect(weatherStrengthText(1)).toBe('盛')
    expect(weatherStrengthText(0.5).length).toBeGreaterThan(0)
    for (const bad of [NaN, Infinity, -1, 2]) expect(weatherStrengthText(bad)).toBe('无')
  })

  it('九域图例行逐域可读、确定，坏 tick 也不产出 NaN 文案', () => {
    const rows = weatherLegendRows(946)
    expect(rows).toHaveLength(9)
    expect(rows.map((r) => r.province)).toEqual([...ALL_PROVINCES])
    for (const r of rows) {
      expect(r.label.length).toBeGreaterThan(0)
      expect(r.weatherText.length).toBeGreaterThan(0)
      expect(r.label).not.toContain('NaN')
      expect(r.label).not.toContain('undefined')
    }
    expect(weatherLegendRows(946)).toEqual(rows)
    for (const r of weatherLegendRows(NaN)) expect(r.weatherText.length).toBeGreaterThan(0)
  })

  it('逐域预报串接三槽读数，未知域或坏区间给空串', () => {
    const text = weatherForecastText('donglai', 0)
    expect(text).toContain('→')
    expect(text).toContain(weatherLabel('rain'))
    expect(weatherForecastText('donglai', 0)).toBe(text)
    expect(weatherForecastText('nope', 0)).toBe('')
    expect(weatherForecastText('donglai', NaN)).toBe('')
  })

  it('锋面标记给出 [0,1] 位置与可读文案，坏 tick 不查', () => {
    const m = weatherFrontMark(FRONT_PERIOD_TICKS / 2)!
    expect(m.fraction).toBeCloseTo(0.5, 5)
    expect(m.label.length).toBeGreaterThan(0)
    expect(weatherFrontMark(NaN)).toBeNull()
    expect(weatherFrontMark(-1)).toBeNull()
  })

  it('总览标题复述季节与天气普查，坏 tick 给空串', () => {
    const headline = worldWeatherHeadline(946)
    const season = worldWeatherSeason(946)!
    expect(headline).toContain(season.name)
    expect(headline).toContain('晴')
    expect(worldWeatherHeadline(946)).toBe(headline)
    expect(worldWeatherHeadline(NaN)).toBe('')
    expect(worldWeatherHeadline(SLOT_TICKS * 1000).length).toBeGreaterThan(0)
  })
})
