/**
 * NPC 低调 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Modesty {
  text: string
  level: number
}

export const MODESTIES: Record<string, Modesty> = {
  huolang: { text: '有人夸就说运气好。', level: 8 },
  tiejiang: { text: '打了好剑也不摆。', level: 7 },
  xuanshangpai: { text: '认得字也不卖弄。', level: 5 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Modesty | null => {
  if (!isNpc(id) || !MODESTIES[id]) return null
  return { ...MODESTIES[id] }
}

/** 低调（副本），未知给 null */
export function modestyOf(id: unknown): Modesty | null { return find(id) }
/** 文字，未知给空串 */
export function modestyLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function modestyLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=6） */
export function isModest(id: unknown): boolean { return modestyLevel(id) >= 6 }
/** 全部 NPC id */
export function modestyIds(): string[] { return Object.keys(MODESTIES) }
