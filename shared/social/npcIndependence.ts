/**
 * NPC 独立 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Independence {
  text: string
  level: number
}

export const INDEPENDENCES: Record<string, Independence> = {
  huolang: { text: '一个人的摊子也开得下去。', level: 9 },
  tiejiang: { text: '自己的炉子自己管。', level: 8 },
  xuanshangpai: { text: '告示一个人翻。', level: 6 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Independence | null => {
  if (!isNpc(id) || !INDEPENDENCES[id]) return null
  return { ...INDEPENDENCES[id] }
}

/** 独立（副本），未知给 null */
export function independenceOf(id: unknown): Independence | null { return find(id) }
/** 文字，未知给空串 */
export function independenceLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function independenceLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=7） */
export function isIndependentType(id: unknown): boolean { return independenceLevel(id) >= 7 }
/** 全部 NPC id */
export function independenceIds(): string[] { return Object.keys(INDEPENDENCES) }
