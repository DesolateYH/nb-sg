/**
 * NPC 不靠谱 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Unreliable {
  text: string
  level: number
}

export const UNRELIABLES: Record<string, Unreliable> = {
  huolang: { text: '说好的价又涨了。', level: 7 },
  tiejiang: { text: '答应的活忘了。', level: 8 },
  xuanshangpai: { text: '告示念一半就走。', level: 3 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Unreliable | null => {
  if (!isNpc(id) || !UNRELIABLES[id]) return null
  return { ...UNRELIABLES[id] }
}

/** 不靠谱（副本），未知给 null */
export function unreliableOf(id: unknown): Unreliable | null { return find(id) }
/** 文字，未知给空串 */
export function unreliableLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function unreliableLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=6） */
export function isUnreliable(id: unknown): boolean { return unreliableLevel(id) >= 6 }
/** 全部 NPC id */
export function unreliableIds(): string[] { return Object.keys(UNRELIABLES) }
