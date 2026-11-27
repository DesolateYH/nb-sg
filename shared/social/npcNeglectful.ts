/**
 * NPC 失职 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Neglectful {
  text: string
  level: number
}

export const NEGLECTFULS: Record<string, Neglectful> = {
  huolang: { text: '摊子三天不收拾。', level: 8 },
  tiejiang: { text: '炉子忘了封。', level: 7 },
  xuanshangpai: { text: '告示过期不换。', level: 3 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Neglectful | null => {
  if (!isNpc(id) || !NEGLECTFULS[id]) return null
  return { ...NEGLECTFULS[id] }
}

/** 失职（副本），未知给 null */
export function neglectfulOf(id: unknown): Neglectful | null { return find(id) }
/** 文字，未知给空串 */
export function neglectfulLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function neglectfulLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=6） */
export function isNeglectful(id: unknown): boolean { return neglectfulLevel(id) >= 6 }
/** 全部 NPC id */
export function neglectfulIds(): string[] { return Object.keys(NEGLECTFULS) }
