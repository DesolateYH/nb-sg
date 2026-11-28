/**
 * NPC 鲁莽 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Recklessness {
  text: string
  level: number
}

export const RECKLESSES: Record<string, Recklessness> = {
  huolang: { text: '见货就收不看来路。', level: 7 },
  tiejiang: { text: '不看矿就下锤。', level: 8 },
  xuanshangpai: { text: '告示没看完就接。', level: 3 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Recklessness | null => {
  if (!isNpc(id) || !RECKLESSES[id]) return null
  return { ...RECKLESSES[id] }
}

/** 鲁莽（副本），未知给 null */
export function recklessnessOf(id: unknown): Recklessness | null { return find(id) }
/** 文字，未知给空串 */
export function recklessnessLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function recklessnessLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=7） */
export function isReckless(id: unknown): boolean { return recklessnessLevel(id) >= 7 }
/** 全部 NPC id */
export function recklessnessIds(): string[] { return Object.keys(RECKLESSES) }
