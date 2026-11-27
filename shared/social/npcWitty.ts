/**
 * NPC 机智 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Witty {
  text: string
  level: number
}

export const WITTIES: Record<string, Witty> = {
  huolang: { text: '一句话就把人逗笑。', level: 9 },
  tiejiang: { text: '锤子敲出个点子。', level: 7 },
  xuanshangpai: { text: '告示边角写出新解。', level: 6 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Witty | null => {
  if (!isNpc(id) || !WITTIES[id]) return null
  return { ...WITTIES[id] }
}

/** 机智（副本），未知给 null */
export function wittyOf(id: unknown): Witty | null { return find(id) }
/** 文字，未知给空串 */
export function wittyLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function wittyLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=7） */
export function isWitty(id: unknown): boolean { return wittyLevel(id) >= 7 }
/** 全部 NPC id */
export function wittyIds(): string[] { return Object.keys(WITTIES) }
