import { WAYSTATIONS } from './waystation'
import { ringAt } from './map'

/**
 * 踏勘溪谷四驿成就（纯派生，独立模块）。
 *
 * 全图九座驿站按带分：中心村在竹林、溪谷四座、古迹四座，乱石岗没有驿站
 * （那里只有守关精英）。所以「跨四带」没法靠驿站判据成立，这里改成一条
 * 真能做到的硬目标：溪谷四驿全踏勘。驿站按 ringAt 归带，纯函数从 visited
 * 现算，不进协议、不进存档。
 *
 * ⚠ 目标（四座）demo 自创：官方没有驿站系统。
 */
export const CREEK_STATION_IDS = WAYSTATIONS
  .filter((w) => ringAt(w.x, w.y) === 'creek')
  .map((w) => w.id)

export const CREEK_STATIONS_ACHIEVEMENT = {
  id: 'visitCreekStations',
  name: '溪谷巡礼',
  desc: '踏勘溪谷的 4 座驿站',
} as const

export function creekStationProgress(visited: readonly string[]): { got: number; need: number } {
  const seen = new Set(
    (Array.isArray(visited) ? visited : []).filter((v): v is string => typeof v === 'string'),
  )
  const got = CREEK_STATION_IDS.filter((id) => seen.has(id)).length
  return { got, need: CREEK_STATION_IDS.length }
}
