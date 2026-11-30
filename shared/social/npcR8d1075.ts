/**
 * NPC 豪放志 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface R8d1075 {
  text: string
  level: number
}

export const R8D1075: Record<string, R8d1075> = {
  huolang: { text: '他向来豪放', level: 1 },
  tiejiang: { text: '说到豪放他最有话说', level: 7 },
  xuanshangpai: { text: '对豪放他一向看得淡', level: 5 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): R8d1075 | null => {
  if (!isNpc(id) || !R8D1075[id]) return null
  return { ...R8D1075[id] }
}

/** 豪放志（副本），未知给 null */
export function r8d1075Of(id: unknown): R8d1075 | null { return find(id) }
/** 文字，未知给空串 */
export function r8d1075Line(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function r8d1075Level(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=5） */
export function isR8D1075(id: unknown): boolean { return r8d1075Level(id) >= 5 }
/** 全部 NPC id */
export function r8d1075Ids(): string[] { return Object.keys(R8D1075) }
