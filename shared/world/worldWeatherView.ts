/**
 * 全域气候呈现层 —— 把 worldWeather 的读数翻成图例、预报、锋面标记与总览标题。
 * 纯派生：不存状态，天气/季节/坐标一律回既有模块现算；不进协议、不进存档。
 *
 * ⚠ 天气中文名、强度分档与文案格式都是 run5 蓝图下的 demo 自创内容。
 */
import { GREATER_W, type ProvinceId } from './worldBounds'
import { WEATHER_IDS, type WeatherId } from '../weather'
import {
  weatherFrontAt, worldWeatherWindow, FRONT_PERIOD_TICKS, SLOT_TICKS,
} from './worldWeather'
import {
  worldWeatherZones, worldWeatherSeason,
} from './worldWeatherIntegration'

const WEATHER_LABELS: Readonly<Record<WeatherId, string>> = Object.freeze({
  clear: '晴', rain: '雨', fog: '雾', dust: '尘',
})

/** 天气中文名；未知 id（含原型链键）给空串，不泄漏对象源码 */
export function weatherLabel(id: unknown): string {
  if (typeof id !== 'string' || !WEATHER_IDS.includes(id as WeatherId)) return ''
  return WEATHER_LABELS[id as WeatherId]
}

/** 强度分档文案；坏读数退到「无」，不把 NaN 写进界面 */
export function weatherStrengthText(strength: number): string {
  if (!Number.isFinite(strength) || strength < 0 || strength > 1) return '无'
  if (strength < 0.2) return '无'
  if (strength < 0.6) return '微'
  if (strength < 0.9) return '浓'
  return '盛'
}

export interface WeatherLegendRow {
  province: ProvinceId
  label: string
  weatherText: string
  strengthText: string
}

/** 九域天气图例：逐域拼装，坏 tick 也给「不明」而不是 NaN / undefined */
export function weatherLegendRows(tick: number): WeatherLegendRow[] {
  return worldWeatherZones(tick).map((z) => {
    const label = weatherLabel(z.weather?.id)
    return {
      province: z.province,
      label: `${z.name} · ${label || '不明'}`,
      weatherText: `${label || '不明'} · ${weatherStrengthText(z.weather?.strength ?? NaN)}`,
      strengthText: weatherStrengthText(z.weather?.strength ?? NaN),
    }
  })
}

/** 逐域未来三槽预报；窗口为空（坏 id / 坏 tick）时给空串 */
export function weatherForecastText(id: string, tick: number): string {
  const rows = worldWeatherWindow(id, tick, tick + 3 * SLOT_TICKS)
  if (rows.length === 0) return ''
  return rows.map((r) => weatherLabel(r.weather.id) || '不明').join(' → ')
}

export interface WeatherFrontMark {
  id: string
  /** 锋面在世界横轴上的位置比例，0..1 */
  fraction: number
  label: string
}

/** 锋面地图标记；坏 tick 不查，避免把 NaN 坐标送进渲染 */
export function weatherFrontMark(tick: number): WeatherFrontMark | null {
  const front = weatherFrontAt(tick)
  if (!front) return null
  return {
    id: front.id,
    fraction: front.x / GREATER_W,
    label: `${weatherLabel(front.weather)}锋面 · 宽 ${Math.round(front.width)} · ${FRONT_PERIOD_TICKS} tick 一轮`,
  }
}

/** 总览标题直接复述季节普查行，不另写一份计数逻辑 */
export function worldWeatherHeadline(tick: number): string {
  return worldWeatherSeason(tick)?.text ?? ''
}
