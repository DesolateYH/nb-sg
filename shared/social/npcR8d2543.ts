/**
 * NPC 谨慎锐 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface R8d2543 {
  text: string
  level: number
}

export const R8D2543: Record<string, R8d2543> = {
  huolang: { text: '他向来谨慎', level: 7 },
  tiejiang: { text: '说到谨慎他最有话说', level: 1 },
  xuanshangpai: { text: '对谨慎他一向看得淡', level: 3 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): R8d2543 | null => {
  if (!isNpc(id) || !R8D2543[id]) return null
  return { ...R8D2543[id] }
}

/** 谨慎锐（副本），未知给 null */
export function r8d2543Of(id: unknown): R8d2543 | null { return find(id) }
/** 文字，未知给空串 */
export function r8d2543Line(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function r8d2543Level(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=3） */
export function isR8D2543(id: unknown): boolean { return r8d2543Level(id) >= 3 }
/** 全部 NPC id */
export function r8d2543Ids(): string[] { return Object.keys(R8D2543) }
