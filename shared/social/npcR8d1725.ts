/**
 * NPC 耐心品 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface R8d1725 {
  text: string
  level: number
}

export const R8D1725: Record<string, R8d1725> = {
  huolang: { text: '他向来耐心', level: 1 },
  tiejiang: { text: '说到耐心他最有话说', level: 7 },
  xuanshangpai: { text: '对耐心他一向看得淡', level: 5 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): R8d1725 | null => {
  if (!isNpc(id) || !R8D1725[id]) return null
  return { ...R8D1725[id] }
}

/** 耐心品（副本），未知给 null */
export function r8d1725Of(id: unknown): R8d1725 | null { return find(id) }
/** 文字，未知给空串 */
export function r8d1725Line(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function r8d1725Level(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=5） */
export function isR8D1725(id: unknown): boolean { return r8d1725Level(id) >= 5 }
/** 全部 NPC id */
export function r8d1725Ids(): string[] { return Object.keys(R8D1725) }
