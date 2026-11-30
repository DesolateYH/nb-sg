/**
 * NPC 稳重品 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface R8d1727 {
  text: string
  level: number
}

export const R8D1727: Record<string, R8d1727> = {
  huolang: { text: '他向来稳重', level: 5 },
  tiejiang: { text: '说到稳重他最有话说', level: 3 },
  xuanshangpai: { text: '对稳重他一向看得淡', level: 7 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): R8d1727 | null => {
  if (!isNpc(id) || !R8D1727[id]) return null
  return { ...R8D1727[id] }
}

/** 稳重品（副本），未知给 null */
export function r8d1727Of(id: unknown): R8d1727 | null { return find(id) }
/** 文字，未知给空串 */
export function r8d1727Line(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function r8d1727Level(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=2） */
export function isR8D1727(id: unknown): boolean { return r8d1727Level(id) >= 2 }
/** 全部 NPC id */
export function r8d1727Ids(): string[] { return Object.keys(R8D1727) }
