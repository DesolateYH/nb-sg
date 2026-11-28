/**
 * NPC 羡慕 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Envy {
  text: string
  level: number
}

export const ENVIES: Record<string, Envy> = {
  huolang: { text: '看你新衣看了看自己担子。', level: 4 },
  tiejiang: { text: '瞄了眼你的剑。', level: 8 },
  xuanshangpai: { text: '看你认字多了，叹了口气。', level: 5 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Envy | null => {
  if (!isNpc(id) || !ENVIES[id]) return null
  return { ...ENVIES[id] }
}

/** 羡慕（副本），未知给 null */
export function envyOf(id: unknown): Envy | null { return find(id) }
/** 文字，未知给空串 */
export function envyLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function envyLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=7） */
export function isEnvious(id: unknown): boolean { return envyLevel(id) >= 7 }
/** 全部 NPC id */
export function envyIds(): string[] { return Object.keys(ENVIES) }
