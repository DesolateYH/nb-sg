/**
 * NPC 果断度 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface R8d0013 {
  text: string
  level: number
}

export const R8D0013: Record<string, R8d0013> = {
  huolang: { text: '他向来果断', level: 7 },
  tiejiang: { text: '说到果断他最有话说', level: 1 },
  xuanshangpai: { text: '对果断他一向看得淡', level: 3 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): R8d0013 | null => {
  if (!isNpc(id) || !R8D0013[id]) return null
  return { ...R8D0013[id] }
}

/** 果断度（副本），未知给 null */
export function r8d0013Of(id: unknown): R8d0013 | null { return find(id) }
/** 文字，未知给空串 */
export function r8d0013Line(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function r8d0013Level(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=3） */
export function isR8D0013(id: unknown): boolean { return r8d0013Level(id) >= 3 }
/** 全部 NPC id */
export function r8d0013Ids(): string[] { return Object.keys(R8D0013) }
