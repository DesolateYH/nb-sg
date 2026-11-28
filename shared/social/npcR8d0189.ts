/**
 * NPC 守信感 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface R8d0189 {
  text: string
  level: number
}

export const R8D0189: Record<string, R8d0189> = {
  huolang: { text: '他向来守信', level: 9 },
  tiejiang: { text: '说到守信他最有话说', level: 9 },
  xuanshangpai: { text: '对守信他一向看得淡', level: 9 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): R8d0189 | null => {
  if (!isNpc(id) || !R8D0189[id]) return null
  return { ...R8D0189[id] }
}

/** 守信感（副本），未知给 null */
export function r8d0189Of(id: unknown): R8d0189 | null { return find(id) }
/** 文字，未知给空串 */
export function r8d0189Line(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function r8d0189Level(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=4） */
export function isR8D0189(id: unknown): boolean { return r8d0189Level(id) >= 4 }
/** 全部 NPC id */
export function r8d0189Ids(): string[] { return Object.keys(R8D0189) }
