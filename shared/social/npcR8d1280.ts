/**
 * NPC 温柔意 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface R8d1280 {
  text: string
  level: number
}

export const R8D1280: Record<string, R8d1280> = {
  huolang: { text: '他向来温柔', level: 6 },
  tiejiang: { text: '说到温柔他最有话说', level: 2 },
  xuanshangpai: { text: '对温柔他一向看得淡', level: 0 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): R8d1280 | null => {
  if (!isNpc(id) || !R8D1280[id]) return null
  return { ...R8D1280[id] }
}

/** 温柔意（副本），未知给 null */
export function r8d1280Of(id: unknown): R8d1280 | null { return find(id) }
/** 文字，未知给空串 */
export function r8d1280Line(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function r8d1280Level(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=5） */
export function isR8D1280(id: unknown): boolean { return r8d1280Level(id) >= 5 }
/** 全部 NPC id */
export function r8d1280Ids(): string[] { return Object.keys(R8D1280) }
