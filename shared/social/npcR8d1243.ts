/**
 * NPC 谨慎意 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface R8d1243 {
  text: string
  level: number
}

export const R8D1243: Record<string, R8d1243> = {
  huolang: { text: '他向来谨慎', level: 7 },
  tiejiang: { text: '说到谨慎他最有话说', level: 1 },
  xuanshangpai: { text: '对谨慎他一向看得淡', level: 3 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): R8d1243 | null => {
  if (!isNpc(id) || !R8D1243[id]) return null
  return { ...R8D1243[id] }
}

/** 谨慎意（副本），未知给 null */
export function r8d1243Of(id: unknown): R8d1243 | null { return find(id) }
/** 文字，未知给空串 */
export function r8d1243Line(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function r8d1243Level(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=3） */
export function isR8D1243(id: unknown): boolean { return r8d1243Level(id) >= 3 }
/** 全部 NPC id */
export function r8d1243Ids(): string[] { return Object.keys(R8D1243) }
