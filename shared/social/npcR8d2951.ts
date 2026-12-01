/**
 * NPC 正直穆 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface R8d2951 {
  text: string
  level: number
}

export const R8D2951: Record<string, R8d2951> = {
  huolang: { text: '他向来正直', level: 3 },
  tiejiang: { text: '说到正直他最有话说', level: 5 },
  xuanshangpai: { text: '对正直他一向看得淡', level: 1 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): R8d2951 | null => {
  if (!isNpc(id) || !R8D2951[id]) return null
  return { ...R8D2951[id] }
}

/** 正直穆（副本），未知给 null */
export function r8d2951Of(id: unknown): R8d2951 | null { return find(id) }
/** 文字，未知给空串 */
export function r8d2951Line(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function r8d2951Level(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=1） */
export function isR8D2951(id: unknown): boolean { return r8d2951Level(id) >= 1 }
/** 全部 NPC id */
export function r8d2951Ids(): string[] { return Object.keys(R8D2951) }
