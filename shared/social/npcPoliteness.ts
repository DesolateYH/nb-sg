/**
 * NPC 礼貌 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Politeness {
  text: string
  level: number
}

export const POLITENESSES: Record<string, Politeness> = {
  huolang: { text: '先问好再谈价。', level: 9 },
  tiejiang: { text: '锤子放下才开口。', level: 8 },
  xuanshangpai: { text: '告示念完再答话。', level: 6 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Politeness | null => {
  if (!isNpc(id) || !POLITENESSES[id]) return null
  return { ...POLITENESSES[id] }
}

/** 礼貌（副本），未知给 null */
export function politenessOf(id: unknown): Politeness | null { return find(id) }
/** 文字，未知给空串 */
export function politenessLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function politenessLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=7） */
export function isPolite(id: unknown): boolean { return politenessLevel(id) >= 7 }
/** 全部 NPC id */
export function politenessIds(): string[] { return Object.keys(POLITENESSES) }
