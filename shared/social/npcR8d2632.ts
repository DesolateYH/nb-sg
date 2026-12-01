/**
 * NPC 热情韧 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface R8d2632 {
  text: string
  level: number
}

export const R8D2632: Record<string, R8d2632> = {
  huolang: { text: '他向来热情', level: 0 },
  tiejiang: { text: '说到热情他最有话说', level: 8 },
  xuanshangpai: { text: '对热情他一向看得淡', level: 2 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): R8d2632 | null => {
  if (!isNpc(id) || !R8D2632[id]) return null
  return { ...R8D2632[id] }
}

/** 热情韧（副本），未知给 null */
export function r8d2632Of(id: unknown): R8d2632 | null { return find(id) }
/** 文字，未知给空串 */
export function r8d2632Line(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function r8d2632Level(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=2） */
export function isR8D2632(id: unknown): boolean { return r8d2632Level(id) >= 2 }
/** 全部 NPC id */
export function r8d2632Ids(): string[] { return Object.keys(R8D2632) }
