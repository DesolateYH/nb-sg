/**
 * NPC 稳重见 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface R8d1527 {
  text: string
  level: number
}

export const R8D1527: Record<string, R8d1527> = {
  huolang: { text: '他向来稳重', level: 5 },
  tiejiang: { text: '说到稳重他最有话说', level: 3 },
  xuanshangpai: { text: '对稳重他一向看得淡', level: 7 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): R8d1527 | null => {
  if (!isNpc(id) || !R8D1527[id]) return null
  return { ...R8D1527[id] }
}

/** 稳重见（副本），未知给 null */
export function r8d1527Of(id: unknown): R8d1527 | null { return find(id) }
/** 文字，未知给空串 */
export function r8d1527Line(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function r8d1527Level(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=2） */
export function isR8D1527(id: unknown): boolean { return r8d1527Level(id) >= 2 }
/** 全部 NPC id */
export function r8d1527Ids(): string[] { return Object.keys(R8D1527) }
