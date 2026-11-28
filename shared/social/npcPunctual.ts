/**
 * NPC 守时 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Punctual {
  text: string
  level: number
}

export const PUNCTUALS: Record<string, Punctual> = {
  huolang: { text: '说辰时开摊就准点。', level: 9 },
  tiejiang: { text: '约定交活的从不拖。', level: 8 },
  xuanshangpai: { text: '告示一旬一换不差。', level: 6 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Punctual | null => {
  if (!isNpc(id) || !PUNCTUALS[id]) return null
  return { ...PUNCTUALS[id] }
}

/** 守时（副本），未知给 null */
export function punctualOf(id: unknown): Punctual | null { return find(id) }
/** 文字，未知给空串 */
export function punctualLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function punctualLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=7） */
export function isPunctual(id: unknown): boolean { return punctualLevel(id) >= 7 }
/** 全部 NPC id */
export function punctualIds(): string[] { return Object.keys(PUNCTUALS) }
