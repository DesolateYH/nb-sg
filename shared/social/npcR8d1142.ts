/**
 * NPC 虚心情 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface R8d1142 {
  text: string
  level: number
}

export const R8D1142: Record<string, R8d1142> = {
  huolang: { text: '他向来虚心', level: 0 },
  tiejiang: { text: '说到虚心他最有话说', level: 8 },
  xuanshangpai: { text: '对虚心他一向看得淡', level: 2 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): R8d1142 | null => {
  if (!isNpc(id) || !R8D1142[id]) return null
  return { ...R8D1142[id] }
}

/** 虚心情（副本），未知给 null */
export function r8d1142Of(id: unknown): R8d1142 | null { return find(id) }
/** 文字，未知给空串 */
export function r8d1142Line(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function r8d1142Level(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=2） */
export function isR8D1142(id: unknown): boolean { return r8d1142Level(id) >= 2 }
/** 全部 NPC id */
export function r8d1142Ids(): string[] { return Object.keys(R8D1142) }
