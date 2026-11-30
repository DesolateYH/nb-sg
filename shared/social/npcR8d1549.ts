/**
 * NPC 圆滑见 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface R8d1549 {
  text: string
  level: number
}

export const R8D1549: Record<string, R8d1549> = {
  huolang: { text: '他向来圆滑', level: 9 },
  tiejiang: { text: '说到圆滑他最有话说', level: 9 },
  xuanshangpai: { text: '对圆滑他一向看得淡', level: 9 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): R8d1549 | null => {
  if (!isNpc(id) || !R8D1549[id]) return null
  return { ...R8D1549[id] }
}

/** 圆滑见（副本），未知给 null */
export function r8d1549Of(id: unknown): R8d1549 | null { return find(id) }
/** 文字，未知给空串 */
export function r8d1549Line(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function r8d1549Level(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=4） */
export function isR8D1549(id: unknown): boolean { return r8d1549Level(id) >= 4 }
/** 全部 NPC id */
export function r8d1549Ids(): string[] { return Object.keys(R8D1549) }
