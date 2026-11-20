import { describe, it, expect } from 'vitest'
import { WEATHER_IDS } from '../shared/weather'
import { weatherMobAlert } from '../shared/weatherMobAlert'

describe('天气与怪物警觉提示', () => {
  it('每种天气都有一句提示，非空', () => {
    for (const id of WEATHER_IDS) expect(weatherMobAlert(id).length).toBeGreaterThan(0)
  })

  it('雾天怪物更难发现你、雨天脚步声被盖住 —— 提示随天气变', () => {
    expect(weatherMobAlert('fog')).not.toBe(weatherMobAlert('clear'))
    expect(weatherMobAlert('rain')).not.toBe(weatherMobAlert('clear'))
  })

  it('未知/原型链键/非字符串退化成晴天提示，不抛', () => {
    const calm = weatherMobAlert('clear')
    for (const bad of ['nope', '', 'toString', '__proto__', 42, null, undefined] as any[]) {
      expect(weatherMobAlert(bad)).toBe(calm)
    }
  })
})
