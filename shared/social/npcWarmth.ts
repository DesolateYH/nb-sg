/**
 * NPC 温暖 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Warmth {
  text: string
  level: number
}

export const WARMS: Record<string, Warmth> = {
  huolang: { text: '给你递了杯热水。', level: 8 },
  tiejiang: { text: '把炉边最暖的位子让给你。', level: 9 },
  xuanshangpai: { text: '把披风借你挡风。', level: 6 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Warmth | null => {
  if (!isNpc(id) || !WARMS[id]) return null
  return { ...WARMS[id] }
}

/** 温暖（副本），未知给 null */
export function warmthOf(id: unknown): Warmth | null { return find(id) }
/** 文字，未知给空串 */
export function warmthLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function warmthLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=7） */
export function isWarm(id: unknown): boolean { return warmthLevel(id) >= 7 }
/** 全部 NPC id */
export function warmthIds(): string[] { return Object.keys(WARMS) }
