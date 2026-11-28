/**
 * NPC 赠礼价值 —— 同一样东西对不同人的分量，纯数据。
 *
 * ⚠ 价值数值 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export const VALUES: Record<string, Record<string, number>> = {
  huolang: { zhusun: 8, lugen: 6, canyu: 3 },
  tiejiang: { chitiekuang: 9, tieding: 5, xiaoducang: 2 },
  xuanshangpai: { canyu: 7, zhusun: 4, lugen: 4 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown, item: unknown): number => {
  if (!isNpc(id) || typeof item !== 'string') return 0
  const table = VALUES[id]
  return table && Object.prototype.hasOwnProperty.call(table, item) ? table[item] : 0
}

/** 礼物对某人的价值，未知给 0 */
export function valueOf(id: unknown, item: unknown): number {
  return find(id, item)
}

/** 按价值降序的物品 id */
export function valuedItems(id: unknown): string[] {
  if (!isNpc(id) || !VALUES[id]) return []
  return Object.keys(VALUES[id]).sort((a, b) => VALUES[id][b] - VALUES[id][a] || a.localeCompare(b))
}

/** 是否很受用（价值 >=5） */
export function isPrized(id: unknown, item: unknown): boolean {
  return find(id, item) >= 5
}

/** 一行可读，未知给空串 */
export function valueLine(id: unknown, item: unknown): string {
  const v = find(id, item)
  return v ? `${id}收到${item}：值 ${v}` : ''
}
