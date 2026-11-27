/**
 * NPC 变通 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Flexible {
  text: string
  level: number
}

export const FLEXIBLES: Record<string, Flexible> = {
  huolang: { text: '价钱好商量。', level: 8 },
  tiejiang: { text: '材料不够也能凑合。', level: 3 },
  xuanshangpai: { text: '告示的规矩也有例外。', level: 7 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Flexible | null => {
  if (!isNpc(id) || !FLEXIBLES[id]) return null
  return { ...FLEXIBLES[id] }
}

/** 变通（副本），未知给 null */
export function flexibleOf(id: unknown): Flexible | null { return find(id) }
/** 文字，未知给空串 */
export function flexibleLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function flexibleLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=6） */
export function isFlexible(id: unknown): boolean { return flexibleLevel(id) >= 6 }
/** 全部 NPC id */
export function flexibleIds(): string[] { return Object.keys(FLEXIBLES) }
