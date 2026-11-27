/**
 * NPC 吃苦耐劳 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Hardy {
  text: string
  level: number
}

export const HARDYS: Record<string, Hardy> = {
  huolang: { text: '风雪里照常挑货。', level: 9 },
  tiejiang: { text: '炉边再热也守着。', level: 8 },
  xuanshangpai: { text: '告示跑十几里也送。', level: 6 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Hardy | null => {
  if (!isNpc(id) || !HARDYS[id]) return null
  return { ...HARDYS[id] }
}

/** 吃苦耐劳（副本），未知给 null */
export function hardyOf(id: unknown): Hardy | null { return find(id) }
/** 文字，未知给空串 */
export function hardyLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function hardyLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=7） */
export function isHardy(id: unknown): boolean { return hardyLevel(id) >= 7 }
/** 全部 NPC id */
export function hardyIds(): string[] { return Object.keys(HARDYS) }
