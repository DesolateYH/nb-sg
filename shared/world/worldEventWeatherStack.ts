/**
 * 域内事件与天气叠加 —— 同一个域此刻既可能在开窗的世界事件，也可能正下着某种天气。
 * 把两者并成一条读数，给 HUD 与地图一句话与一个组合标签。
 *
 * 为什么要做：worldEvents 与 worldWeather 各自独立，玩家在域里看到「风暴锋面过境」
 * 和「雨」时，两条提示分开飘，读不出它们是同一场面。这里只做拼装，两边的判据都回到
 * 既有模块现算；不进协议、不进存档，两端同 tick 同值。
 *
 * 天气是否算「在下」：强度达到 WEATHER_ACTIVE_MIN（与 worldWeatherView 的「微」分档同界），
 * 更淡的天气在读数里按晴处理，避免渐入渐出的尾巴被当成一场雨。
 *
 * ⚠ 组合标签与文案格式、强度门槛都是 demo 自创。
 */
import { worldWeatherAt } from './worldWeather'
import { worldEventInProvince } from './worldEvents'
import { weatherLabel, weatherStrengthText } from './worldWeatherView'
import { provinceCell } from './worldBounds'
import { PROVINCES } from './borderSegments'
import type { WeatherId } from '../weather'

/** 天气算「在下」的强度下限 */
export const WEATHER_ACTIVE_MIN = 0.2

export type WeatherEventCombo = 'both' | 'event' | 'weather' | 'none'

export interface WeatherEventStack {
  province: string
  combined: WeatherEventCombo
  /** 生效的天气；淡去或晴为 null */
  weather: WeatherId | null
  /** 正在开窗的事件名；没有则为空串 */
  eventName: string
  text: string
}

/**
 * 某域此刻的事件与天气叠加读数。域键未知（含原型链键）或 tick 非法返回 null。
 */
export function worldEventWeatherStack(province: string, tick: number): WeatherEventStack | null {
  const cell = provinceCell(province)
  if (!cell) return null
  const w = worldWeatherAt(province, tick)
  if (!w) return null
  // 天气用域 id（beimo），世界事件表用格键（r0c0），两者在这里按格索引对齐
  const key = `r${cell.row}c${cell.col}`
  const event = worldEventInProvince(tick, key)
  const weather = w.id !== 'clear' && w.strength >= WEATHER_ACTIVE_MIN ? w.id : null
  const eventName = event ? event.name : ''
  const provinceName = PROVINCES.find((p) => p.key === key)?.name ?? '未知域'

  if (event && weather) {
    return {
      province,
      combined: 'both',
      weather,
      eventName,
      text: `${eventName}，天气${weatherLabel(weather)}（${weatherStrengthText(w.strength)}）`,
    }
  }
  if (event) {
    return { province, combined: 'event', weather: null, eventName, text: `${eventName}，天气晴` }
  }
  if (weather) {
    return {
      province,
      combined: 'weather',
      weather,
      eventName: '',
      text: `${provinceName}域${weatherLabel(weather)}（${weatherStrengthText(w.strength)}），无事件`,
    }
  }
  return { province, combined: 'none', weather: null, eventName: '', text: `${provinceName}域晴朗，无事件` }
}
