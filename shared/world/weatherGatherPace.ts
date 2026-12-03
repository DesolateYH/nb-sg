/**
 * 天气对采集节奏的影响 —— 九域里某处正在下雨/起雾/扬尘时，采集点刷新慢一截。
 *
 * 为什么要做：全域气候（worldWeather）只给色罩与锋面读数，九域采集点至今不管天气。
 * 这里把「这个位置此刻的天气与强度」现算成一个刷新倍率，供采集判定与提示文案复用。
 * 天气与坐标都从 tick 现算，两端同值，不进协议、不进存档。
 *
 * 强度 s 把满强度系数往晴天的 1 拉：`mul = 1 + (full - 1) * s`，与 weatherEffect 同式；
 * 晴天强度恒为 0，所以晴空采集完全不变。
 *
 * ⚠ 满强度系数与「慢一截」的文案口径全部是 demo 自创（官方没有天气影响采集的数值）。
 */
import { weatherAtWorld } from './worldWeather'
import { weatherLabel } from './worldWeatherView'
import type { WeatherId } from '../weather'

/** 每种天气满强度时的刷新倍率（>= 1，越大越慢）。晴为中性。demo 自创。 */
export const WEATHER_GATHER_FULL: Readonly<Record<WeatherId, number>> = Object.freeze({
  clear: 1,
  rain: 1.2,
  fog: 1.1,
  dust: 1.15,
})

export interface WeatherGatherPace {
  /** 该处实际生效的天气（锋面覆盖后的结果） */
  weather: WeatherId
  /** 采集点刷新倍率，>= 1，越大越慢 */
  respawnMul: number
  /** 一句玩家可读的节奏文案 */
  text: string
}

/**
 * 世界坐标处的采集刷新倍率。坐标越界、非有限或 tick 不合法时返回 null，
 * 调用方按「无天气影响」处理即可。
 */
export function weatherGatherPace(x: number, y: number, tick: number): WeatherGatherPace | null {
  const w = weatherAtWorld(x, y, tick)
  if (!w) return null
  const full = WEATHER_GATHER_FULL[w.id]
  const s = Number.isFinite(w.strength) ? Math.min(1, Math.max(0, w.strength)) : 0
  const respawnMul = 1 + (full - 1) * s
  const pct = Math.round((respawnMul - 1) * 100)
  if (pct <= 0) {
    return { weather: w.id, respawnMul, text: `${weatherLabel(w.id)}天采集节奏如常` }
  }
  return {
    weather: w.id,
    respawnMul,
    text: `${weatherLabel(w.id)}天采集慢 ${pct}%`,
  }
}
