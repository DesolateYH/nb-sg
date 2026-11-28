/**
 * NPC 漠然 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Indifferent {
  text: string
  level: number
}

export const INDIFFERENTS: Record<string, Indifferent> = {
  huolang: { text: '问什么都随便。', level: 8 },
  tiejiang: { text: '炉子灭了也不管。', level: 9 },
  xuanshangpai: { text: '告示贴不贴无所谓。', level: 3 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Indifferent | null => {
  if (!isNpc(id) || !INDIFFERENTS[id]) return null
  return { ...INDIFFERENTS[id] }
}

/** 漠然（副本），未知给 null */
export function indifferentOf(id: unknown): Indifferent | null { return find(id) }
/** 文字，未知给空串 */
export function indifferentLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function indifferentLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=6） */
export function isIndifferentType(id: unknown): boolean { return indifferentLevel(id) >= 6 }
/** 全部 NPC id */
export function indifferentIds(): string[] { return Object.keys(INDIFFERENTS) }
