/**
 * NPC 幽默魂 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface R8d2361 {
  text: string
  level: number
}

export const R8D2361: Record<string, R8d2361> = {
  huolang: { text: '他向来幽默', level: 3 },
  tiejiang: { text: '说到幽默他最有话说', level: 5 },
  xuanshangpai: { text: '对幽默他一向看得淡', level: 1 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): R8d2361 | null => {
  if (!isNpc(id) || !R8D2361[id]) return null
  return { ...R8D2361[id] }
}

/** 幽默魂（副本），未知给 null */
export function r8d2361Of(id: unknown): R8d2361 | null { return find(id) }
/** 文字，未知给空串 */
export function r8d2361Line(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function r8d2361Level(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=1） */
export function isR8D2361(id: unknown): boolean { return r8d2361Level(id) >= 1 }
/** 全部 NPC id */
export function r8d2361Ids(): string[] { return Object.keys(R8D2361) }
