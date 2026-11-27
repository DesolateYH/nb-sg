/**
 * NPC 忠诚 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Devotion {
  text: string
  level: number
}

export const DEVOTIONS: Record<string, Devotion> = {
  huolang: { text: '货给你留到最后。', level: 6 },
  tiejiang: { text: '你的活从不推。', level: 9 },
  xuanshangpai: { text: '你说的话都记着。', level: 8 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Devotion | null => {
  if (!isNpc(id) || !DEVOTIONS[id]) return null
  return { ...DEVOTIONS[id] }
}

/** 忠诚（副本），未知给 null */
export function devotionOf(id: unknown): Devotion | null { return find(id) }
/** 文字，未知给空串 */
export function devotionLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function devotionLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=7） */
export function isDevoted(id: unknown): boolean { return devotionLevel(id) >= 7 }
/** 全部 NPC id */
export function devotionIds(): string[] { return Object.keys(DEVOTIONS) }
