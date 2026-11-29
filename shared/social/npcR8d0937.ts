/**
 * NPC 宽容锋 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface R8d0937 {
  text: string
  level: number
}

export const R8D0937: Record<string, R8d0937> = {
  huolang: { text: '他向来宽容', level: 5 },
  tiejiang: { text: '说到宽容他最有话说', level: 3 },
  xuanshangpai: { text: '对宽容他一向看得淡', level: 7 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): R8d0937 | null => {
  if (!isNpc(id) || !R8D0937[id]) return null
  return { ...R8D0937[id] }
}

/** 宽容锋（副本），未知给 null */
export function r8d0937Of(id: unknown): R8d0937 | null { return find(id) }
/** 文字，未知给空串 */
export function r8d0937Line(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function r8d0937Level(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=2） */
export function isR8D0937(id: unknown): boolean { return r8d0937Level(id) >= 2 }
/** 全部 NPC id */
export function r8d0937Ids(): string[] { return Object.keys(R8D0937) }
