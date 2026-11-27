/**
 * NPC 严厉 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Stern {
  text: string
  level: number
}

export const STERNS: Record<string, Stern> = {
  huolang: { text: '犯错就没好脸。', level: 8 },
  tiejiang: { text: '料不合格直接退。', level: 9 },
  xuanshangpai: { text: '告示写错当场指正。', level: 4 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Stern | null => {
  if (!isNpc(id) || !STERNS[id]) return null
  return { ...STERNS[id] }
}

/** 严厉（副本），未知给 null */
export function sternOf(id: unknown): Stern | null { return find(id) }
/** 文字，未知给空串 */
export function sternLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function sternLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=6） */
export function isStern(id: unknown): boolean { return sternLevel(id) >= 6 }
/** 全部 NPC id */
export function sternIds(): string[] { return Object.keys(STERNS) }
