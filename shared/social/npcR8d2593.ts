/**
 * NPC 无私锐 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface R8d2593 {
  text: string
  level: number
}

export const R8D2593: Record<string, R8d2593> = {
  huolang: { text: '他向来无私', level: 7 },
  tiejiang: { text: '说到无私他最有话说', level: 1 },
  xuanshangpai: { text: '对无私他一向看得淡', level: 3 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): R8d2593 | null => {
  if (!isNpc(id) || !R8D2593[id]) return null
  return { ...R8D2593[id] }
}

/** 无私锐（副本），未知给 null */
export function r8d2593Of(id: unknown): R8d2593 | null { return find(id) }
/** 文字，未知给空串 */
export function r8d2593Line(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function r8d2593Level(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=3） */
export function isR8D2593(id: unknown): boolean { return r8d2593Level(id) >= 3 }
/** 全部 NPC id */
export function r8d2593Ids(): string[] { return Object.keys(R8D2593) }
