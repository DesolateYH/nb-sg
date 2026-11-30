/**
 * NPC 毅力志 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface R8d1098 {
  text: string
  level: number
}

export const R8D1098: Record<string, R8d1098> = {
  huolang: { text: '他向来毅力', level: 2 },
  tiejiang: { text: '说到毅力他最有话说', level: 6 },
  xuanshangpai: { text: '对毅力他一向看得淡', level: 8 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): R8d1098 | null => {
  if (!isNpc(id) || !R8D1098[id]) return null
  return { ...R8D1098[id] }
}

/** 毅力志（副本），未知给 null */
export function r8d1098Of(id: unknown): R8d1098 | null { return find(id) }
/** 文字，未知给空串 */
export function r8d1098Line(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function r8d1098Level(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=3） */
export function isR8D1098(id: unknown): boolean { return r8d1098Level(id) >= 3 }
/** 全部 NPC id */
export function r8d1098Ids(): string[] { return Object.keys(R8D1098) }
