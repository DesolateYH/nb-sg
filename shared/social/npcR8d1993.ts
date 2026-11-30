/**
 * NPC 无私怀 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface R8d1993 {
  text: string
  level: number
}

export const R8D1993: Record<string, R8d1993> = {
  huolang: { text: '他向来无私', level: 7 },
  tiejiang: { text: '说到无私他最有话说', level: 1 },
  xuanshangpai: { text: '对无私他一向看得淡', level: 3 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): R8d1993 | null => {
  if (!isNpc(id) || !R8D1993[id]) return null
  return { ...R8D1993[id] }
}

/** 无私怀（副本），未知给 null */
export function r8d1993Of(id: unknown): R8d1993 | null { return find(id) }
/** 文字，未知给空串 */
export function r8d1993Line(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function r8d1993Level(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=3） */
export function isR8D1993(id: unknown): boolean { return r8d1993Level(id) >= 3 }
/** 全部 NPC id */
export function r8d1993Ids(): string[] { return Object.keys(R8D1993) }
