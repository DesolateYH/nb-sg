/**
 * NPC 直率魄 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface R8d2476 {
  text: string
  level: number
}

export const R8D2476: Record<string, R8d2476> = {
  huolang: { text: '他向来直率', level: 8 },
  tiejiang: { text: '说到直率他最有话说', level: 0 },
  xuanshangpai: { text: '对直率他一向看得淡', level: 6 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): R8d2476 | null => {
  if (!isNpc(id) || !R8D2476[id]) return null
  return { ...R8D2476[id] }
}

/** 直率魄（副本），未知给 null */
export function r8d2476Of(id: unknown): R8d2476 | null { return find(id) }
/** 文字，未知给空串 */
export function r8d2476Line(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function r8d2476Level(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=1） */
export function isR8D2476(id: unknown): boolean { return r8d2476Level(id) >= 1 }
/** 全部 NPC id */
export function r8d2476Ids(): string[] { return Object.keys(R8D2476) }
