/**
 * NPC 大度心 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface R8d0336 {
  text: string
  level: number
}

export const R8D0336: Record<string, R8d0336> = {
  huolang: { text: '他向来大度', level: 8 },
  tiejiang: { text: '说到大度他最有话说', level: 0 },
  xuanshangpai: { text: '对大度他一向看得淡', level: 6 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): R8d0336 | null => {
  if (!isNpc(id) || !R8D0336[id]) return null
  return { ...R8D0336[id] }
}

/** 大度心（副本），未知给 null */
export function r8d0336Of(id: unknown): R8d0336 | null { return find(id) }
/** 文字，未知给空串 */
export function r8d0336Line(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function r8d0336Level(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=1） */
export function isR8D0336(id: unknown): boolean { return r8d0336Level(id) >= 1 }
/** 全部 NPC id */
export function r8d0336Ids(): string[] { return Object.keys(R8D0336) }
