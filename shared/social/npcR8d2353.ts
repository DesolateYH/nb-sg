/**
 * NPC 刚直魂 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface R8d2353 {
  text: string
  level: number
}

export const R8D2353: Record<string, R8d2353> = {
  huolang: { text: '他向来刚直', level: 7 },
  tiejiang: { text: '说到刚直他最有话说', level: 1 },
  xuanshangpai: { text: '对刚直他一向看得淡', level: 3 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): R8d2353 | null => {
  if (!isNpc(id) || !R8D2353[id]) return null
  return { ...R8D2353[id] }
}

/** 刚直魂（副本），未知给 null */
export function r8d2353Of(id: unknown): R8d2353 | null { return find(id) }
/** 文字，未知给空串 */
export function r8d2353Line(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function r8d2353Level(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=3） */
export function isR8D2353(id: unknown): boolean { return r8d2353Level(id) >= 3 }
/** 全部 NPC id */
export function r8d2353Ids(): string[] { return Object.keys(R8D2353) }
