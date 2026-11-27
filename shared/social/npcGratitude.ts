/**
 * NPC 感激 —— 受了恩惠怎么谢，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Gratitude {
  text: string
  level: number
}

export const GRATITUDES: Record<string, Gratitude> = {
  huolang: { text: '下次给你算便宜些。', level: 5 },
  tiejiang: { text: '给你白打一件小物。', level: 8 },
  xuanshangpai: { text: '替你多念一遍告示。', level: 4 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Gratitude | null => {
  if (!isNpc(id) || !GRATITUDES[id]) return null
  return { ...GRATITUDES[id] }
}

/** 感激（副本），未知给 null */
export function gratitudeOf(id: unknown): Gratitude | null { return find(id) }
/** 文字，未知给空串 */
export function gratitudeLine(id: unknown): string { const g = find(id); return g ? g.text : '' }
/** 感激程度，未知给 0 */
export function gratitudeLevel(id: unknown): number { const g = find(id); return g ? g.level : 0 }
/** 是否知恩（>=6） */
export function isGrateful(id: unknown): boolean { return gratitudeLevel(id) >= 6 }
/** 全部 NPC id */
export function gratitudeIds(): string[] { return NPC_PROFILES.map((p) => p.id) }
