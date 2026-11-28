/**
 * NPC 开朗心 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface R8d0333 {
  text: string
  level: number
}

export const R8D0333: Record<string, R8d0333> = {
  huolang: { text: '他向来开朗', level: 7 },
  tiejiang: { text: '说到开朗他最有话说', level: 1 },
  xuanshangpai: { text: '对开朗他一向看得淡', level: 3 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): R8d0333 | null => {
  if (!isNpc(id) || !R8D0333[id]) return null
  return { ...R8D0333[id] }
}

/** 开朗心（副本），未知给 null */
export function r8d0333Of(id: unknown): R8d0333 | null { return find(id) }
/** 文字，未知给空串 */
export function r8d0333Line(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function r8d0333Level(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=3） */
export function isR8D0333(id: unknown): boolean { return r8d0333Level(id) >= 3 }
/** 全部 NPC id */
export function r8d0333Ids(): string[] { return Object.keys(R8D0333) }
