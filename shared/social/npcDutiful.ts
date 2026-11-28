/**
 * NPC 尽责 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Dutiful {
  text: string
  level: number
}

export const DUTIFULS: Record<string, Dutiful> = {
  huolang: { text: '分内的事从不落下。', level: 9 },
  tiejiang: { text: '炉子该封就封。', level: 8 },
  xuanshangpai: { text: '告示该换就换。', level: 6 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Dutiful | null => {
  if (!isNpc(id) || !DUTIFULS[id]) return null
  return { ...DUTIFULS[id] }
}

/** 尽责（副本），未知给 null */
export function dutifulOf(id: unknown): Dutiful | null { return find(id) }
/** 文字，未知给空串 */
export function dutifulLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function dutifulLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=7） */
export function isDutiful(id: unknown): boolean { return dutifulLevel(id) >= 7 }
/** 全部 NPC id */
export function dutifulIds(): string[] { return Object.keys(DUTIFULS) }
