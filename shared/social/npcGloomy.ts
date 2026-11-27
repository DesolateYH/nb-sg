/**
 * NPC 阴郁 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Gloomy {
  text: string
  level: number
}

export const GLOOMIES: Record<string, Gloomy> = {
  huolang: { text: '一整天不吭声。', level: 8 },
  tiejiang: { text: '炉子烧着也不看。', level: 9 },
  xuanshangpai: { text: '告示念完就叹气。', level: 3 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Gloomy | null => {
  if (!isNpc(id) || !GLOOMIES[id]) return null
  return { ...GLOOMIES[id] }
}

/** 阴郁（副本），未知给 null */
export function gloomyOf(id: unknown): Gloomy | null { return find(id) }
/** 文字，未知给空串 */
export function gloomyLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function gloomyLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=6） */
export function isGloomy(id: unknown): boolean { return gloomyLevel(id) >= 6 }
/** 全部 NPC id */
export function gloomyIds(): string[] { return Object.keys(GLOOMIES) }
