/**
 * NPC 不耐烦 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Impatient {
  text: string
  level: number
}

export const IMPATIENTS: Record<string, Impatient> = {
  huolang: { text: '听两句就插话。', level: 8 },
  tiejiang: { text: '料试一下就下锤。', level: 7 },
  xuanshangpai: { text: '告示没念完就走。', level: 3 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Impatient | null => {
  if (!isNpc(id) || !IMPATIENTS[id]) return null
  return { ...IMPATIENTS[id] }
}

/** 不耐烦（副本），未知给 null */
export function impatientOf(id: unknown): Impatient | null { return find(id) }
/** 文字，未知给空串 */
export function impatientLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function impatientLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=6） */
export function isImpatient(id: unknown): boolean { return impatientLevel(id) >= 6 }
/** 全部 NPC id */
export function impatientIds(): string[] { return Object.keys(IMPATIENTS) }
