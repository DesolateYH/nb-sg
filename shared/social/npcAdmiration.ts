/**
 * NPC 钦佩 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Admiration {
  text: string
  level: number
}

export const ADMIRATIONS: Record<string, Admiration> = {
  huolang: { text: '看你走路的架势，点了点头。', level: 5 },
  tiejiang: { text: '看你打铁的样子，哼了一声。', level: 4 },
  xuanshangpai: { text: '看你认字快，啧了一声。', level: 8 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Admiration | null => {
  if (!isNpc(id) || !ADMIRATIONS[id]) return null
  return { ...ADMIRATIONS[id] }
}

/** 钦佩（副本），未知给 null */
export function admirationOf(id: unknown): Admiration | null { return find(id) }
/** 文字，未知给空串 */
export function admirationLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function admirationLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=7） */
export function isAdmiring(id: unknown): boolean { return admirationLevel(id) >= 7 }
/** 全部 NPC id */
export function admirationIds(): string[] { return Object.keys(ADMIRATIONS) }
