/**
 * NPC 恶意 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Malevolent {
  text: string
  level: number
}

export const MALEVOLENTS: Record<string, Malevolent> = {
  huolang: { text: '见人好就使坏。', level: 8 },
  tiejiang: { text: '料里做手脚。', level: 9 },
  xuanshangpai: { text: '告示专挑人的痛处念。', level: 3 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Malevolent | null => {
  if (!isNpc(id) || !MALEVOLENTS[id]) return null
  return { ...MALEVOLENTS[id] }
}

/** 恶意（副本），未知给 null */
export function malevolentOf(id: unknown): Malevolent | null { return find(id) }
/** 文字，未知给空串 */
export function malevolentLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function malevolentLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=6） */
export function isMalevolent(id: unknown): boolean { return malevolentLevel(id) >= 6 }
/** 全部 NPC id */
export function malevolentIds(): string[] { return Object.keys(MALEVOLENTS) }
