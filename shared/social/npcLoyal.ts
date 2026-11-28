/**
 * NPC 忠诚 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Loyal {
  text: string
  level: number
}

export const LOYALS: Record<string, Loyal> = {
  huolang: { text: '货郎认准的客从不坑。', level: 9 },
  tiejiang: { text: '师徒情分从不背。', level: 8 },
  xuanshangpai: { text: '告示牌守了几十年。', level: 6 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Loyal | null => {
  if (!isNpc(id) || !LOYALS[id]) return null
  return { ...LOYALS[id] }
}

/** 忠诚（副本），未知给 null */
export function loyalOf(id: unknown): Loyal | null { return find(id) }
/** 文字，未知给空串 */
export function loyalLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function loyalLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=7） */
export function isLoyal(id: unknown): boolean { return loyalLevel(id) >= 7 }
/** 全部 NPC id */
export function loyalIds(): string[] { return Object.keys(LOYALS) }
