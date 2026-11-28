/**
 * NPC 虚伪 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Hypocrisy {
  text: string
  level: number
}

export const HYPOCRISIES: Record<string, Hypocrisy> = {
  huolang: { text: '嘴上夸货手里压价。', level: 7 },
  tiejiang: { text: '当面说好背后嫌料。', level: 8 },
  xuanshangpai: { text: '念告示时挑人下菜。', level: 3 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Hypocrisy | null => {
  if (!isNpc(id) || !HYPOCRISIES[id]) return null
  return { ...HYPOCRISIES[id] }
}

/** 虚伪（副本），未知给 null */
export function hypocrisyOf(id: unknown): Hypocrisy | null { return find(id) }
/** 文字，未知给空串 */
export function hypocrisyLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function hypocrisyLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=6） */
export function isHypocritical(id: unknown): boolean { return hypocrisyLevel(id) >= 6 }
/** 全部 NPC id */
export function hypocrisyIds(): string[] { return Object.keys(HYPOCRISIES) }
