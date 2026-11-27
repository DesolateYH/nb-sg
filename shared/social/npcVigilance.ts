/**
 * NPC 戒备 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Vigilance {
  text: string
  level: number
}

export const VIGILANCES: Record<string, Vigilance> = {
  huolang: { text: '先看你一眼才答话。', level: 9 },
  tiejiang: { text: '料入炉前再敲一遍。', level: 8 },
  xuanshangpai: { text: '告示要核对才信。', level: 6 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Vigilance | null => {
  if (!isNpc(id) || !VIGILANCES[id]) return null
  return { ...VIGILANCES[id] }
}

/** 戒备（副本），未知给 null */
export function vigilanceOf(id: unknown): Vigilance | null { return find(id) }
/** 文字，未知给空串 */
export function vigilanceLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function vigilanceLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=7） */
export function isVigilant(id: unknown): boolean { return vigilanceLevel(id) >= 7 }
/** 全部 NPC id */
export function vigilanceIds(): string[] { return Object.keys(VIGILANCES) }
