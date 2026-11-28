/**
 * 对话距离感 —— 交情不同，站多近才不觉得冒犯，纯数据。
 *
 * ⚠ 距离数值 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export const DISTANCES: Record<string, Record<string, number>> = {
  huolang: { stranger: 80, known: 60, trusted: 40 },
  tiejiang: { stranger: 100, known: 70, trusted: 50 },
  xuanshangpai: { stranger: 90, known: 65, trusted: 45 },
}

const TEXT: Record<string, string> = {
  stranger: '隔着摊子说话',
  known: '凑近了些',
  trusted: '几乎并肩站着',
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)

const find = (id: unknown, rel: unknown): number => {
  if (!isNpc(id) || typeof rel !== 'string') return 0
  const table = DISTANCES[id]
  return table && Object.prototype.hasOwnProperty.call(table, rel) ? table[rel] : 0
}

/** 合适距离，未知给 0 */
export function distanceOf(id: unknown, rel: unknown): number {
  return find(id, rel)
}

/** 距离说明，未知给空串 */
export function distanceText(id: unknown, rel: unknown): string {
  if (!isNpc(id) || typeof rel !== 'string') return ''
  return Object.prototype.hasOwnProperty.call(TEXT, rel) ? TEXT[rel] : ''
}

/** 实际距离是否过近 */
export function isTooClose(id: unknown, rel: unknown, actual: number): boolean {
  const want = find(id, rel)
  if (!want || !Number.isFinite(actual) || actual < 0 || !Number.isInteger(actual)) return false
  return actual < want
}

/** 该 NPC 的距离档位 */
export function distanceRelations(id: unknown): string[] {
  if (!isNpc(id) || !DISTANCES[id]) return []
  return Object.keys(DISTANCES[id])
}

/** 一行可读，未知给空串 */
export function distanceLine(id: unknown, rel: unknown): string {
  const d = find(id, rel)
  return d ? `${distanceText(id, rel)}（约 ${d} px）` : ''
}
