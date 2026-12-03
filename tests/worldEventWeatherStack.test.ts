import { describe, it, expect } from 'vitest'
import {
  worldEventWeatherStack, WEATHER_ACTIVE_MIN,
} from '../shared/world/worldEventWeatherStack'
import { worldEventInProvince as eventByKey } from '../shared/world/worldEvents'
import { worldWeatherAt } from '../shared/world/worldWeather'
import { ALL_PROVINCES, provinceCell } from '../shared/world/worldBounds'

/** 世界事件表用格键 r<row>c<col>，天气用域 id；测试里按格索引对齐 */
const worldEventInProvince = (tick: number, province: string) => {
  const cell = provinceCell(province)!
  return eventByKey(tick, `r${cell.row}c${cell.col}`)
}

/** 扫全域找第一个满足谓词的 (域, tick) */
function findPair(pred: (province: string, tick: number) => boolean): { province: string; tick: number } {
  for (let t = 0; t < 120000; t += 13) {
    for (const province of ALL_PROVINCES) {
      if (pred(province, t)) return { province, tick: t }
    }
  }
  throw new Error('no matching (province, tick) in scan window')
}

const weatherOn = (province: string, tick: number) => {
  const w = worldWeatherAt(province, tick)!
  return w.id !== 'clear' && w.strength >= WEATHER_ACTIVE_MIN
}

describe('worldEventWeatherStack 域内事件与天气叠加', () => {
  it('事件与天气同时存在：combined 为 both，文案同时带事件名与天气名', () => {
    const { province, tick } = findPair((p, t) => worldEventInProvince(t, p) !== null && weatherOn(p, t))
    const r = worldEventWeatherStack(province, tick)!
    const w = worldWeatherAt(province, tick)!
    expect(r.combined).toBe('both')
    expect(r.eventName).toBe(worldEventInProvince(tick, province)!.name)
    expect(r.weather).toBe(w.id)
    expect(r.text).toContain(r.eventName)
    expect(r.text).toContain('天气')
  })

  it('只有天气没有事件：combined 为 weather，eventName 为空，文案写「无事件」', () => {
    const { province, tick } = findPair((p, t) => worldEventInProvince(t, p) === null && weatherOn(p, t))
    const r = worldEventWeatherStack(province, tick)!
    expect(r.combined).toBe('weather')
    expect(r.eventName).toBe('')
    expect(r.text).toContain('无事件')
  })

  it('只有事件、天气淡去（晴）：combined 为 event，weather 为 null', () => {
    const { province, tick } = findPair((p, t) => worldEventInProvince(t, p) !== null && !weatherOn(p, t))
    const r = worldEventWeatherStack(province, tick)!
    expect(r.combined).toBe('event')
    expect(r.weather).toBeNull()
    expect(r.eventName.length).toBeGreaterThan(0)
  })

  it('两者都没有：combined 为 none，文案写「无事件」', () => {
    const { province, tick } = findPair((p, t) => worldEventInProvince(t, p) === null && !weatherOn(p, t))
    const r = worldEventWeatherStack(province, tick)!
    expect(r.combined).toBe('none')
    expect(r.weather).toBeNull()
    expect(r.eventName).toBe('')
    expect(r.text).toContain('无事件')
  })

  it('坏输入返回 null：未知域、原型链键、非有限 tick', () => {
    expect(worldEventWeatherStack('nowhere', 100)).toBeNull()
    expect(worldEventWeatherStack('toString', 100)).toBeNull()
    expect(worldEventWeatherStack('zhongzhou', Number.NaN)).toBeNull()
    expect(worldEventWeatherStack('zhongzhou', -1)).toBeNull()
  })
})
