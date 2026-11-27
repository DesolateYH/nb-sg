/**
 * NPC 诚实 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Honesty {
  text: string
  level: number
}

export const HONESTIES: Record<string, Honesty> = {
  huolang: { text: '缺斤少两绝不做。', level: 9 },
  tiejiang: { text: '料有瑕疵先说清。', level: 8 },
  xuanshangpai: { text: '告示看不懂就说看不懂。', level: 6 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Honesty | null => {
  if (!isNpc(id) || !HONESTIES[id]) return null
  return { ...HONESTIES[id] }
}

/** 诚实（副本），未知给 null */
export function honestyOf(id: unknown): Honesty | null { return find(id) }
/** 文字，未知给空串 */
export function honestyLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function honestyLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=7） */
export function isHonestType(id: unknown): boolean { return honestyLevel(id) >= 7 }
/** 全部 NPC id */
export function honestyIds(): string[] { return Object.keys(HONESTIES) }
