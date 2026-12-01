/**
 * NPC 豁达魂 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface R8d2335 {
  text: string
  level: number
}

export const R8D2335: Record<string, R8d2335> = {
  huolang: { text: '他向来豁达', level: 1 },
  tiejiang: { text: '说到豁达他最有话说', level: 7 },
  xuanshangpai: { text: '对豁达他一向看得淡', level: 5 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): R8d2335 | null => {
  if (!isNpc(id) || !R8D2335[id]) return null
  return { ...R8D2335[id] }
}

/** 豁达魂（副本），未知给 null */
export function r8d2335Of(id: unknown): R8d2335 | null { return find(id) }
/** 文字，未知给空串 */
export function r8d2335Line(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function r8d2335Level(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=5） */
export function isR8D2335(id: unknown): boolean { return r8d2335Level(id) >= 5 }
/** 全部 NPC id */
export function r8d2335Ids(): string[] { return Object.keys(R8D2335) }
