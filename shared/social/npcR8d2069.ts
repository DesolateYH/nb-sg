/**
 * NPC 英勇风 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface R8d2069 {
  text: string
  level: number
}

export const R8D2069: Record<string, R8d2069> = {
  huolang: { text: '他向来英勇', level: 9 },
  tiejiang: { text: '说到英勇他最有话说', level: 9 },
  xuanshangpai: { text: '对英勇他一向看得淡', level: 9 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): R8d2069 | null => {
  if (!isNpc(id) || !R8D2069[id]) return null
  return { ...R8D2069[id] }
}

/** 英勇风（副本），未知给 null */
export function r8d2069Of(id: unknown): R8d2069 | null { return find(id) }
/** 文字，未知给空串 */
export function r8d2069Line(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function r8d2069Level(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=4） */
export function isR8D2069(id: unknown): boolean { return r8d2069Level(id) >= 4 }
/** 全部 NPC id */
export function r8d2069Ids(): string[] { return Object.keys(R8D2069) }
