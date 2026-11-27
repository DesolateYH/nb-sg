/**
 * NPC 犹豫不决 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Vacillating {
  text: string
  level: number
}

export const VACILLATINGS: Record<string, Vacillating> = {
  huolang: { text: '价争半天定不下来。', level: 8 },
  tiejiang: { text: '料挑半天选不出。', level: 7 },
  xuanshangpai: { text: '告示看半天接不接。', level: 3 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Vacillating | null => {
  if (!isNpc(id) || !VACILLATINGS[id]) return null
  return { ...VACILLATINGS[id] }
}

/** 犹豫不决（副本），未知给 null */
export function vacillatingOf(id: unknown): Vacillating | null { return find(id) }
/** 文字，未知给空串 */
export function vacillatingLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function vacillatingLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=6） */
export function isVacillating(id: unknown): boolean { return vacillatingLevel(id) >= 6 }
/** 全部 NPC id */
export function vacillatingIds(): string[] { return Object.keys(VACILLATINGS) }
