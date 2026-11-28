/**
 * NPC 恭敬 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Reverent {
  text: string
  level: number
}

export const REVERENTS: Record<string, Reverent> = {
  huolang: { text: '对老人先让座。', level: 9 },
  tiejiang: { text: '炉前不敢喧哗。', level: 8 },
  xuanshangpai: { text: '念碑文先整衣冠。', level: 6 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Reverent | null => {
  if (!isNpc(id) || !REVERENTS[id]) return null
  return { ...REVERENTS[id] }
}

/** 恭敬（副本），未知给 null */
export function reverentOf(id: unknown): Reverent | null { return find(id) }
/** 文字，未知给空串 */
export function reverentLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function reverentLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=7） */
export function isReverent(id: unknown): boolean { return reverentLevel(id) >= 7 }
/** 全部 NPC id */
export function reverentIds(): string[] { return Object.keys(REVERENTS) }
