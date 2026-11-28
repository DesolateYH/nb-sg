/**
 * NPC 世故度 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface R8d0050 {
  text: string
  level: number
}

export const R8D0050: Record<string, R8d0050> = {
  huolang: { text: '他向来世故', level: 6 },
  tiejiang: { text: '说到世故他最有话说', level: 2 },
  xuanshangpai: { text: '对世故他一向看得淡', level: 0 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): R8d0050 | null => {
  if (!isNpc(id) || !R8D0050[id]) return null
  return { ...R8D0050[id] }
}

/** 世故度（副本），未知给 null */
export function r8d0050Of(id: unknown): R8d0050 | null { return find(id) }
/** 文字，未知给空串 */
export function r8d0050Line(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function r8d0050Level(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=5） */
export function isR8D0050(id: unknown): boolean { return r8d0050Level(id) >= 5 }
/** 全部 NPC id */
export function r8d0050Ids(): string[] { return Object.keys(R8D0050) }
