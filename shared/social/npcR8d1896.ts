/**
 * NPC 专心格 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface R8d1896 {
  text: string
  level: number
}

export const R8D1896: Record<string, R8d1896> = {
  huolang: { text: '他向来专心', level: 8 },
  tiejiang: { text: '说到专心他最有话说', level: 0 },
  xuanshangpai: { text: '对专心他一向看得淡', level: 6 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): R8d1896 | null => {
  if (!isNpc(id) || !R8D1896[id]) return null
  return { ...R8D1896[id] }
}

/** 专心格（副本），未知给 null */
export function r8d1896Of(id: unknown): R8d1896 | null { return find(id) }
/** 文字，未知给空串 */
export function r8d1896Line(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function r8d1896Level(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=1） */
export function isR8D1896(id: unknown): boolean { return r8d1896Level(id) >= 1 }
/** 全部 NPC id */
export function r8d1896Ids(): string[] { return Object.keys(R8D1896) }
