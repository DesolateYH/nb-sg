/**
 * NPC 犹豫 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Hesitation {
  text: string
  level: number
}

export const HESITATIONS: Record<string, Hesitation> = {
  huolang: { text: '拿起来又放下。', level: 8 },
  tiejiang: { text: '锤子举了半天。', level: 9 },
  xuanshangpai: { text: '告示看了三遍还问人。', level: 3 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Hesitation | null => {
  if (!isNpc(id) || !HESITATIONS[id]) return null
  return { ...HESITATIONS[id] }
}

/** 犹豫（副本），未知给 null */
export function hesitationOf(id: unknown): Hesitation | null { return find(id) }
/** 文字，未知给空串 */
export function hesitationLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function hesitationLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=6） */
export function isHesitant(id: unknown): boolean { return hesitationLevel(id) >= 6 }
/** 全部 NPC id */
export function hesitationIds(): string[] { return Object.keys(HESITATIONS) }
