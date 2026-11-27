/**
 * NPC 屈服 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Yielding {
  text: string
  level: number
}

export const YIELDINGS: Record<string, Yielding> = {
  huolang: { text: '一压价就让。', level: 8 },
  tiejiang: { text: '说料差就换。', level: 7 },
  xuanshangpai: { text: '告示一难就退。', level: 3 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Yielding | null => {
  if (!isNpc(id) || !YIELDINGS[id]) return null
  return { ...YIELDINGS[id] }
}

/** 屈服（副本），未知给 null */
export function yieldingOf(id: unknown): Yielding | null { return find(id) }
/** 文字，未知给空串 */
export function yieldingLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function yieldingLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=6） */
export function isYielding(id: unknown): boolean { return yieldingLevel(id) >= 6 }
/** 全部 NPC id */
export function yieldingIds(): string[] { return Object.keys(YIELDINGS) }
