/**
 * NPC 谦卑 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Meekness {
  text: string
  level: number
}

export const MEEKNESSS: Record<string, Meekness> = {
  huolang: { text: '总是先让人一步。', level: 8 },
  tiejiang: { text: '打铁时也不摆架子。', level: 6 },
  xuanshangpai: { text: '告示念完还向大家拱手。', level: 7 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Meekness | null => {
  if (!isNpc(id) || !MEEKNESSS[id]) return null
  return { ...MEEKNESSS[id] }
}

/** 谦卑（副本），未知给 null */
export function meeknessOf(id: unknown): Meekness | null { return find(id) }
/** 文字，未知给空串 */
export function meeknessLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function meeknessLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=6） */
export function isMeek(id: unknown): boolean { return meeknessLevel(id) >= 6 }
/** 全部 NPC id */
export function meeknessIds(): string[] { return Object.keys(MEEKNESSS) }
