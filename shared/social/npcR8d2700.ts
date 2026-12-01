/**
 * NPC 灵巧韧 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface R8d2700 {
  text: string
  level: number
}

export const R8D2700: Record<string, R8d2700> = {
  huolang: { text: '他向来灵巧', level: 6 },
  tiejiang: { text: '说到灵巧他最有话说', level: 2 },
  xuanshangpai: { text: '对灵巧他一向看得淡', level: 0 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): R8d2700 | null => {
  if (!isNpc(id) || !R8D2700[id]) return null
  return { ...R8D2700[id] }
}

/** 灵巧韧（副本），未知给 null */
export function r8d2700Of(id: unknown): R8d2700 | null { return find(id) }
/** 文字，未知给空串 */
export function r8d2700Line(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function r8d2700Level(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=5） */
export function isR8D2700(id: unknown): boolean { return r8d2700Level(id) >= 5 }
/** 全部 NPC id */
export function r8d2700Ids(): string[] { return Object.keys(R8D2700) }
