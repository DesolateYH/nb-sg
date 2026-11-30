/**
 * NPC 果敢思 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface R8d1406 {
  text: string
  level: number
}

export const R8D1406: Record<string, R8d1406> = {
  huolang: { text: '他向来果敢', level: 8 },
  tiejiang: { text: '说到果敢他最有话说', level: 0 },
  xuanshangpai: { text: '对果敢他一向看得淡', level: 6 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): R8d1406 | null => {
  if (!isNpc(id) || !R8D1406[id]) return null
  return { ...R8D1406[id] }
}

/** 果敢思（副本），未知给 null */
export function r8d1406Of(id: unknown): R8d1406 | null { return find(id) }
/** 文字，未知给空串 */
export function r8d1406Line(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function r8d1406Level(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=1） */
export function isR8D1406(id: unknown): boolean { return r8d1406Level(id) >= 1 }
/** 全部 NPC id */
export function r8d1406Ids(): string[] { return Object.keys(R8D1406) }
