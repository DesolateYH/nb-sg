/**
 * NPC 务实 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Pragmatic {
  text: string
  level: number
}

export const PRAGMATICS: Record<string, Pragmatic> = {
  huolang: { text: '先看能卖多少钱。', level: 9 },
  tiejiang: { text: '先看料能打什么。', level: 8 },
  xuanshangpai: { text: '告示先看有没有赏钱。', level: 6 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Pragmatic | null => {
  if (!isNpc(id) || !PRAGMATICS[id]) return null
  return { ...PRAGMATICS[id] }
}

/** 务实（副本），未知给 null */
export function pragmaticOf(id: unknown): Pragmatic | null { return find(id) }
/** 文字，未知给空串 */
export function pragmaticLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function pragmaticLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=7） */
export function isPragmatic(id: unknown): boolean { return pragmaticLevel(id) >= 7 }
/** 全部 NPC id */
export function pragmaticIds(): string[] { return Object.keys(PRAGMATICS) }
