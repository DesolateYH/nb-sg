/**
 * NPC 小心性 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface R8d0244 {
  text: string
  level: number
}

export const R8D0244: Record<string, R8d0244> = {
  huolang: { text: '他向来小心', level: 4 },
  tiejiang: { text: '说到小心他最有话说', level: 4 },
  xuanshangpai: { text: '对小心他一向看得淡', level: 4 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): R8d0244 | null => {
  if (!isNpc(id) || !R8D0244[id]) return null
  return { ...R8D0244[id] }
}

/** 小心性（副本），未知给 null */
export function r8d0244Of(id: unknown): R8d0244 | null { return find(id) }
/** 文字，未知给空串 */
export function r8d0244Line(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function r8d0244Level(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=4） */
export function isR8D0244(id: unknown): boolean { return r8d0244Level(id) >= 4 }
/** 全部 NPC id */
export function r8d0244Ids(): string[] { return Object.keys(R8D0244) }
