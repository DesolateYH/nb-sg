/**
 * NPC 谦逊 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Humility {
  text: string
  level: number
}

export const HUMILITIES: Record<string, Humility> = {
  huolang: { text: '价钱让人看着给。', level: 8 },
  tiejiang: { text: '手艺不敢称好。', level: 7 },
  xuanshangpai: { text: '告示说是抄前人的。', level: 5 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Humility | null => {
  if (!isNpc(id) || !HUMILITIES[id]) return null
  return { ...HUMILITIES[id] }
}

/** 谦逊（副本），未知给 null */
export function humilityOf(id: unknown): Humility | null { return find(id) }
/** 文字，未知给空串 */
export function humilityLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function humilityLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=6） */
export function isHumble(id: unknown): boolean { return humilityLevel(id) >= 6 }
/** 全部 NPC id */
export function humilityIds(): string[] { return Object.keys(HUMILITIES) }
