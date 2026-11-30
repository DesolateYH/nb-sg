/**
 * 九域世界时钟 —— 把服务器唯一的 tick 轴读成九个域各自的当地时间。
 *
 * 为什么要做：全域只有一条权威时间轴（快照里的 tick），但九域横跨三个经度带，
 * 同一个 tick 在东海已经是清晨、在西陲还是深夜。若每处 UI 自己加一个偏移，
 * 时差就会有第二份出处；这里从 provinces 的格栅列号现算偏移，从纬度带现算
 * 晨昏窗口，两端（客户端文案 / 服务端事件判据）读同一个函数即可。
 *
 * 全部是纯数据派生：tick 已在快照里，本地时与相位不进协议、不进存档。
 * ⚠ 时差（每列 2 小时）与晨昏窗口（每纬度带差 1 小时）是 demo 自创设定。
 */
import { DAY_LENGTH_S, TICK_RATE } from '../constants'
import { provinceOf, type ProvinceId } from './provinces'

/** 一整天的 tick 数：既有昼夜周期 480s × 20Hz，与 shichen/season 同一条轴。 */
export const DAY_TICKS = DAY_LENGTH_S * TICK_RATE

/** 每域时差（小时）：col 0 = -2，中州 col 1 = 0，col 2 = +2。 */
export const PROVINCE_TZ: Readonly<Record<ProvinceId, number>> = Object.freeze(
  Object.fromEntries((['beimo', 'tianqiong', 'donglai', 'xichui', 'zhongzhou',
    'donghai', 'huoshan', 'youxu', 'nanjiang'] as ProvinceId[]).map((id) => {
    // 从表里现算，不把九个数字抄成第二份常量
    const p = provinceOf(id)
    return [id, p ? (p.col - 1) * 2 : 0]
  })) as Record<ProvinceId, number>,
)

/** 把任意实数折回 [0, 24)，负零也归一。 */
function wrap24(hour: number): number {
  const h = ((hour % 24) + 24) % 24
  return Object.is(h, -0) || h >= 24 ? 0 : h
}

/** 某域当天的晨昏窗口（本地小时）。row 0 最北昼短，row 2 最南昼长。 */
export interface DayWindow {
  sunrise: number
  sunset: number
  dayHours: number
}

export function dayWindow(id: ProvinceId | string): DayWindow | null {
  const p = provinceOf(id)
  if (!p) return null
  const sunrise = 7 - p.row
  const sunset = 17 + p.row
  return { sunrise, sunset, dayHours: sunset - sunrise }
}

/**
 * 全域 tick 在某域的本地小时（0..24 的浮点数）。
 * 坏 tick / 未知 id 返回 null —— 不产出一个看起来合理的假时钟。
 */
export function localHourAt(tick: number, id: ProvinceId | string): number | null {
  // 超过 MAX_SAFE_INTEGER 的 tick 已经丢精度，取模出来的钟点是假的；
  // Number.isInteger 对 1e308 仍返回 true，必须用 isSafeInteger 才挡得住。
  if (!Number.isSafeInteger(tick) || tick < 0) return null
  const offset = provinceOf(id) ? PROVINCE_TZ[id as ProvinceId] : undefined
  if (offset === undefined) return null
  const globalHour = ((tick % DAY_TICKS) / DAY_TICKS) * 24
  return wrap24(globalHour + offset)
}

export type DayPhase = 'dawn' | 'day' | 'dusk' | 'night'

export interface LocalPhase {
  hour: number
  isDay: boolean
  phase: DayPhase
}

/** 日出/日落各占一小时（日落时刻本身仍算黄昏），其余白天为 day、夜里为 night。 */
export function dayPhaseAt(tick: number, id: ProvinceId | string): LocalPhase | null {
  const hour = localHourAt(tick, id)
  const window = dayWindow(id)
  if (hour === null || !window) return null
  if (hour >= window.sunrise && hour <= window.sunset) {
    if (hour < window.sunrise + 1) return { hour, isDay: true, phase: 'dawn' }
    if (hour >= window.sunset - 1) return { hour, isDay: true, phase: 'dusk' }
    return { hour, isDay: true, phase: 'day' }
  }
  return { hour, isDay: false, phase: 'night' }
}
