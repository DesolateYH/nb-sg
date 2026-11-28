/**
 * NPC 地点偏好 —— 每人常去驿站的好恶分，地点 id 从 WAYSTATIONS 现取。
 *
 * ⚠ 偏好分数 demo 自创。纯数据、不进协议存档，两端现算同值。
 */
import { WAYSTATIONS } from '../waystation'
import { NPC_PROFILES } from '../npc/npcIdentity'

const VALID_IDS = new Set<string>(WAYSTATIONS.map((w) => w.id))

export const PREFERRED: Record<string, Record<string, number>> = {
  huolang: { xigu1: 8, xigu2: 6, cun: 5 },
  tiejiang: { guji1: 9, cun: 4, xigu4: 5 },
  xuanshangpai: { guji3: 7, cun: 6, xigu3: 3 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const isPlace = (v: unknown): v is string => typeof v === 'string' && VALID_IDS.has(v)

/** 偏好表副本，未知 NPC 空对象 */
export function preferenceOf(id: unknown): Record<string, number> {
  if (!isNpc(id) || !PREFERRED[id]) return {}
  return { ...PREFERRED[id] }
}

/** 该 NPC 有偏好的地点 id 列表 */
export function placeIds(id: unknown): string[] {
  return Object.keys(preferenceOf(id)).filter(isPlace)
}

/** 某地点的偏好分，未知 NPC / 地点给 0 */
export function scoreOf(id: unknown, place: unknown): number {
  if (!isPlace(place)) return 0
  const table = preferenceOf(id)
  return Object.prototype.hasOwnProperty.call(table, place) ? table[place] : 0
}

/** 按分降序取前 n 个偏好地点，n 坏值退到 1 */
export function topPlaces(id: unknown, n: number): { id: string; score: number }[] {
  const limit = Number.isFinite(n) && n >= 1 && Number.isInteger(n) ? n : 1
  return placeIds(id)
    .map((place) => ({ id: place, score: scoreOf(id, place) }))
    .sort((a, b) => b.score - a.score || a.id.localeCompare(b.id))
    .slice(0, limit)
}

/** 一行可读，未知给空串 */
export function preferenceLine(id: unknown): string {
  const top = topPlaces(id, 1)
  return top.length ? `最常去：${top[0].id}（偏好 ${top[0].score}）` : ''
}
