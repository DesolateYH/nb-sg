/**
 * NPC 无礼 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Disrespectful {
  text: string
  level: number
}

export const DISRESPECTFULS: Record<string, Disrespectful> = {
  huolang: { text: '对老人也直言。', level: 8 },
  tiejiang: { text: '炉边大声喧哗。', level: 9 },
  xuanshangpai: { text: '碑前指指点点。', level: 3 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Disrespectful | null => {
  if (!isNpc(id) || !DISRESPECTFULS[id]) return null
  return { ...DISRESPECTFULS[id] }
}

/** 无礼（副本），未知给 null */
export function disrespectfulOf(id: unknown): Disrespectful | null { return find(id) }
/** 文字，未知给空串 */
export function disrespectfulLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function disrespectfulLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=6） */
export function isDisrespectful(id: unknown): boolean { return disrespectfulLevel(id) >= 6 }
/** 全部 NPC id */
export function disrespectfulIds(): string[] { return Object.keys(DISRESPECTFULS) }
