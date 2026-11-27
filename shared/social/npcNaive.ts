/**
 * NPC 天真 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Naive {
  text: string
  level: number
}

export const NAIVES: Record<string, Naive> = {
  huolang: { text: '什么都往好处想。', level: 9 },
  tiejiang: { text: '料说是好就信。', level: 6 },
  xuanshangpai: { text: '告示写着就当真。', level: 8 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Naive | null => {
  if (!isNpc(id) || !NAIVES[id]) return null
  return { ...NAIVES[id] }
}

/** 天真（副本），未知给 null */
export function naiveOf(id: unknown): Naive | null { return find(id) }
/** 文字，未知给空串 */
export function naiveLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function naiveLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=7） */
export function isNaive(id: unknown): boolean { return naiveLevel(id) >= 7 }
/** 全部 NPC id */
export function naiveIds(): string[] { return Object.keys(NAIVES) }
