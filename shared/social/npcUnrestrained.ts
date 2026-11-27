/**
 * NPC 放纵 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Unrestrained {
  text: string
  level: number
}

export const UNRESTRAINEDS: Record<string, Unrestrained> = {
  huolang: { text: '想说什么就说什么。', level: 8 },
  tiejiang: { text: '锤子想敲就敲。', level: 7 },
  xuanshangpai: { text: '告示想贴歪就贴歪。', level: 3 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Unrestrained | null => {
  if (!isNpc(id) || !UNRESTRAINEDS[id]) return null
  return { ...UNRESTRAINEDS[id] }
}

/** 放纵（副本），未知给 null */
export function unrestrainedOf(id: unknown): Unrestrained | null { return find(id) }
/** 文字，未知给空串 */
export function unrestrainedLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function unrestrainedLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=6） */
export function isUnrestrained(id: unknown): boolean { return unrestrainedLevel(id) >= 6 }
/** 全部 NPC id */
export function unrestrainedIds(): string[] { return Object.keys(UNRESTRAINEDS) }
