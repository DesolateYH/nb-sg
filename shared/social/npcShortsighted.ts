/**
 * NPC 短视 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Shortsighted {
  text: string
  level: number
}

export const SHORTSIGHTEDS: Record<string, Shortsighted> = {
  huolang: { text: '只顾眼前这一单。', level: 8 },
  tiejiang: { text: '料用完了才找。', level: 7 },
  xuanshangpai: { text: '告示贴完才想写什么。', level: 3 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Shortsighted | null => {
  if (!isNpc(id) || !SHORTSIGHTEDS[id]) return null
  return { ...SHORTSIGHTEDS[id] }
}

/** 短视（副本），未知给 null */
export function shortsightedOf(id: unknown): Shortsighted | null { return find(id) }
/** 文字，未知给空串 */
export function shortsightedLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function shortsightedLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=6） */
export function isShortsighted(id: unknown): boolean { return shortsightedLevel(id) >= 6 }
/** 全部 NPC id */
export function shortsightedIds(): string[] { return Object.keys(SHORTSIGHTEDS) }
