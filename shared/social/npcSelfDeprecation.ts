/**
 * NPC 自贬 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface SelfDeprecation {
  text: string
  level: number
}

export const SELFDEPRECATIONS: Record<string, SelfDeprecation> = {
  huolang: { text: '说自己眼拙看不准货。', level: 8 },
  tiejiang: { text: '说这块料打坏了。', level: 5 },
  xuanshangpai: { text: '说告示自己也认不全。', level: 7 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): SelfDeprecation | null => {
  if (!isNpc(id) || !SELFDEPRECATIONS[id]) return null
  return { ...SELFDEPRECATIONS[id] }
}

/** 自贬（副本），未知给 null */
export function selfDeprecationOf(id: unknown): SelfDeprecation | null { return find(id) }
/** 文字，未知给空串 */
export function selfDeprecationLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function selfDeprecationLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=6） */
export function isSelfDeprecating(id: unknown): boolean { return selfDeprecationLevel(id) >= 6 }
/** 全部 NPC id */
export function selfDeprecationIds(): string[] { return Object.keys(SELFDEPRECATIONS) }
