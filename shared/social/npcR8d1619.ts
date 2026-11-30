/**
 * NPC 勤快识 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface R8d1619 {
  text: string
  level: number
}

export const R8D1619: Record<string, R8d1619> = {
  huolang: { text: '他向来勤快', level: 9 },
  tiejiang: { text: '说到勤快他最有话说', level: 9 },
  xuanshangpai: { text: '对勤快他一向看得淡', level: 9 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): R8d1619 | null => {
  if (!isNpc(id) || !R8D1619[id]) return null
  return { ...R8D1619[id] }
}

/** 勤快识（副本），未知给 null */
export function r8d1619Of(id: unknown): R8d1619 | null { return find(id) }
/** 文字，未知给空串 */
export function r8d1619Line(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function r8d1619Level(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=4） */
export function isR8D1619(id: unknown): boolean { return r8d1619Level(id) >= 4 }
/** 全部 NPC id */
export function r8d1619Ids(): string[] { return Object.keys(R8D1619) }
