/**
 * 域内采集刷新 —— 把天气放慢与域内事件加速合成一个刷新倍率。
 *
 * 为什么要做：weatherGatherPace 只看天气，worldEvents 只看开窗，玩家在九域采集时
 * 真正感受到的是两者叠在一起的节奏。这里按域现算：天气倍率（只放慢，>= 1）乘以
 * 事件倍率（只加速，<= 1）。事件之间不叠加，同一域只有一张事件表。
 * 与 gatherSurge 同一条原则：加速只来自事件，天气不会把刷新压到比基准还快。
 *
 * 天气读数按域 id 取（beimo 之类），事件表用格键 r<row>c<col>，两者在本模块内按
 * provinceCell 的格索引对齐。不进协议、不进存档，两端同 tick 同值。
 *
 * ⚠ 事件加速倍率为 demo 自创（官方没有九域采集事件）。
 */
import { worldWeatherAt } from './worldWeather'
import { worldEventInProvince, type WorldEventKind } from './worldEvents'
import { provinceCell } from './worldBounds'
import { WEATHER_GATHER_FULL } from './weatherGatherPace'

/** 事件种类 → 采集刷新倍率（<= 1 才是加速）。庆典与商队与 gatherSurge 的口径一致。 */
export const EVENT_GATHER_MUL: Readonly<Record<WorldEventKind, number>> = Object.freeze({
  festival: 0.5,
  caravan: 0.6,
  boss: 1,
  storm: 1,
})

export interface WorldEventGatherRate {
  province: string
  /** 天气放慢倍率，>= 1 */
  weatherMul: number
  /** 事件加速倍率，<= 1；无事件为 1 */
  eventMul: number
  /** 最终刷新倍率 = weatherMul * eventMul */
  respawnMul: number
  text: string
}

/**
 * 某域此刻的采集刷新倍率。域键未知（含原型链键）或 tick 非法返回 null。
 */
export function worldEventGatherRate(province: string, tick: number): WorldEventGatherRate | null {
  const cell = provinceCell(province)
  if (!cell) return null
  const w = worldWeatherAt(province, tick)
  if (!w) return null
  const weatherMul = 1 + (WEATHER_GATHER_FULL[w.id] - 1) * w.strength
  const event = worldEventInProvince(tick, `r${cell.row}c${cell.col}`)
  const eventMul = event ? EVENT_GATHER_MUL[event.kind] : 1
  const respawnMul = weatherMul * eventMul

  const parts: string[] = []
  if (event && eventMul < 1) parts.push(`${event.name}，刷新 ×${eventMul}`)
  if (weatherMul > 1) parts.push(`天气放慢 ×${Math.round(weatherMul * 100) / 100}`)
  const text = parts.length > 0 ? parts.join(' · ') : '采集节奏如常'
  return { province, weatherMul, eventMul, respawnMul, text }
}
