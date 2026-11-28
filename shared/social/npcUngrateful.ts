/**
 * NPC 忘恩 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Ungrateful {
  text: string
  level: number
}

export const UNGRATEFULS: Record<string, Ungrateful> = {
  huolang: { text: '受了恩也不认。', level: 8 },
  tiejiang: { text: '回赠从不提。', level: 9 },
  xuanshangpai: { text: '告示上的好事不念。', level: 3 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Ungrateful | null => {
  if (!isNpc(id) || !UNGRATEFULS[id]) return null
  return { ...UNGRATEFULS[id] }
}

/** 忘恩（副本），未知给 null */
export function ungratefulOf(id: unknown): Ungrateful | null { return find(id) }
/** 文字，未知给空串 */
export function ungratefulLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function ungratefulLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=6） */
export function isUngrateful(id: unknown): boolean { return ungratefulLevel(id) >= 6 }
/** 全部 NPC id */
export function ungratefulIds(): string[] { return Object.keys(UNGRATEFULS) }
