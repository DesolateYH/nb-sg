/**
 * NPC 机敏 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface QuickWit {
  text: string
  level: number
}

export const QUICKWITS: Record<string, QuickWit> = {
  huolang: { text: '一眼看出你话里有话。', level: 9 },
  tiejiang: { text: '听风声就知矿脉在哪。', level: 6 },
  xuanshangpai: { text: '告示没贴完就知道写什么。', level: 7 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): QuickWit | null => {
  if (!isNpc(id) || !QUICKWITS[id]) return null
  return { ...QUICKWITS[id] }
}

/** 机敏（副本），未知给 null */
export function quickwitOf(id: unknown): QuickWit | null { return find(id) }
/** 文字，未知给空串 */
export function quickwitLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function quickwitLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=7） */
export function isQuickWitted(id: unknown): boolean { return quickwitLevel(id) >= 7 }
/** 全部 NPC id */
export function quickwitIds(): string[] { return Object.keys(QUICKWITS) }
