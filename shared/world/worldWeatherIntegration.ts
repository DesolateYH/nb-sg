/**
 * 全域天气的既有数据接线 —— 把世界气候逐域对齐内容普查，并给地标 / 驿站 /
 * 四季总览一个复用入口。
 *
 * 为什么单独一层：worldWeather 只认 (id, tick) 与世界坐标，而现成的地标、驿站、
 * 城镇表已经在 worldBounds 里映射到大世界。本层只做「按既有锚点查天气」和
 * 「逐域拼装读数」，不抄任何坐标，也不改任何既有表。两端从同一 tick 现算，
 * 不进协议、不进存档。
 *
 * ⚠ 文案格式是 run5 蓝图下的 demo 自创内容。
 */
import {
  ALL_PROVINCES, PROVINCE_SIZE, worldAt, regionAtWorld,
  provinceContentCounts, worldLandmarks, worldWaystations,
  type ProvinceId, type WorldPoint,
} from './worldBounds'
import { weatherAtWorld, type WorldWeather } from './worldWeather'
import { seasonAt, type SeasonId } from './season'
import type { RegionId } from './regions'

export interface WeatherZoneRow {
  province: ProvinceId
  name: string
  center: WorldPoint
  band: RegionId | null
  weather: WorldWeather | null
  landmarks: number
  waystations: number
  towns: number
}

/** 九域天气分区：中心点、地带与内容计数全部从既有表现算 */
export function worldWeatherZones(tick: number): WeatherZoneRow[] {
  const counts = provinceContentCounts()
  return ALL_PROVINCES.map((province, i) => {
    const center = worldAt(province, PROVINCE_SIZE / 2, PROVINCE_SIZE / 2)!
    return {
      province,
      name: province,
      center,
      band: regionAtWorld(center.x, center.y),
      weather: weatherAtWorld(center.x, center.y, tick),
      landmarks: counts[i].landmarks,
      waystations: counts[i].waystations,
      towns: counts[i].towns,
    }
  })
}

function anchorWeather(
  anchors: readonly { id: string; x: number; y: number }[],
  id: unknown, tick: number,
): WorldWeather | null {
  if (typeof id !== 'string') return null
  const found = anchors.find((a) => a.id === id)
  return found ? weatherAtWorld(found.x, found.y, tick) : null
}

/** 既有地标的天气；未知 id 与原型链键不查 */
export function weatherAtLandmark(id: string, tick: number): WorldWeather | null {
  return anchorWeather(worldLandmarks(), id, tick)
}

/** 既有驿站的天气；未知 id 与原型链键不查 */
export function weatherAtWaystation(id: string, tick: number): WorldWeather | null {
  return anchorWeather(worldWaystations(), id, tick)
}

export interface WeatherSeasonSummary {
  season: SeasonId
  name: string
  counts: { clear: number; rain: number; fog: number; dust: number }
  text: string
}

/** 四季 × 九域天气普查：季节走既有 seasonAt，天气走 worldWeatherZones */
export function worldWeatherSeason(tick: number): WeatherSeasonSummary | null {
  const zones = worldWeatherZones(tick)
  if (zones.every((z) => z.weather === null)) return null
  const season = seasonAt(tick)
  const counts = { clear: 0, rain: 0, fog: 0, dust: 0 }
  for (const z of zones) {
    if (z.weather) counts[z.weather.id]++
  }
  return {
    season: season.id,
    name: season.name,
    counts,
    text: `${season.name} · 晴 ${counts.clear} 域 / 雨 ${counts.rain} 域 / 雾 ${counts.fog} 域 / 尘 ${counts.dust} 域`,
  }
}
