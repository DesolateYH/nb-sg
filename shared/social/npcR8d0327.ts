/**
 * NPC 稳重心 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface R8d0327 {
  text: string
  level: number
}

export const R8D0327: Record<string, R8d0327> = {
  huolang: { text: '他向来稳重', level: 5 },
  tiejiang: { text: '说到稳重他最有话说', level: 3 },
  xuanshangpai: { text: '对稳重他一向看得淡', level: 7 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): R8d0327 | null => {
  if (!isNpc(id) || !R8D0327[id]) return null
  return { ...R8D0327[id] }
}

/** 稳重心（副本），未知给 null */
export function r8d0327Of(id: unknown): R8d0327 | null { return find(id) }
/** 文字，未知给空串 */
export function r8d0327Line(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function r8d0327Level(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=2） */
export function isR8D0327(id: unknown): boolean { return r8d0327Level(id) >= 2 }
/** 全部 NPC id */
export function r8d0327Ids(): string[] { return Object.keys(R8D0327) }
