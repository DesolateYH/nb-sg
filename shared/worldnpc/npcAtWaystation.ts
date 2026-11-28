/**
 * NPC 驿站驻点 —— 每人按 tick 在几座驿站间轮转，站点 id 从 WAYSTATIONS 守门。
 *
 * ⚠ 驻点分配与轮转周期 demo 自创。纯叙事、不进协议存档，两端现算同值。
 */
import { WAYSTATIONS } from '../waystation'
import { NPC_PROFILES } from '../npc/npcIdentity'

const VALID = new Set<string>(WAYSTATIONS.map((w) => w.id))

export const STATION_MAP: Record<string, string[]> = {
  huolang: ['cun', 'xigu1', 'xigu2'],
  tiejiang: ['cun', 'guji1', 'xigu4'],
  xuanshangpai: ['cun', 'guji3', 'xigu3'],
}

const IDS = NPC_PROFILES.map((p) => p.id)
const KNOWN = new Set<string>(IDS)
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const isStation = (v: unknown): v is string => typeof v === 'string' && VALID.has(v)

const STATION_TICKS = 1000
const safeTick = (t: number): number =>
  Number.isFinite(t) && t >= 0 && Number.isInteger(t) ? t : 0

/** 某 NPC 此刻所在驿站 id，未知给空串 */
export function stationOf(id: unknown, tick: number): string {
  if (!isNpc(id) || !STATION_MAP[id]) return ''
  const list = STATION_MAP[id].filter(isStation)
  if (!list.length) return ''
  return list[Math.floor(safeTick(tick) / STATION_TICKS) % list.length]
}

/** 此刻在某站的 NPC id 列表 */
export function npcsAt(station: unknown, tick: number): string[] {
  if (!isStation(station)) return []
  return IDS.filter((id) => stationOf(id, tick) === station)
}

/** 该 NPC 的全部驻点（副本） */
export function stationIds(id: unknown): string[] {
  if (!isNpc(id) || !STATION_MAP[id]) return []
  return STATION_MAP[id].filter(isStation).slice()
}

/** 驻点数 */
export function stationCount(id: unknown): number {
  return stationIds(id).length
}

/** 一行可读，未知给空串 */
export function stationLine(id: unknown, tick: number): string {
  const station = stationOf(id, tick)
  return station ? `${id}这会儿在${station}` : ''
}
