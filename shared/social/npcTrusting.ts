/**
 * NPC 轻信 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Trusting {
  text: string
  level: number
}

export const TRUSTINGS: Record<string, Trusting> = {
  huolang: { text: '人说啥都信。', level: 8 },
  tiejiang: { text: '料说是好铁就收。', level: 5 },
  xuanshangpai: { text: '告示写着就当真。', level: 7 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Trusting | null => {
  if (!isNpc(id) || !TRUSTINGS[id]) return null
  return { ...TRUSTINGS[id] }
}

/** 轻信（副本），未知给 null */
export function trustingOf(id: unknown): Trusting | null { return find(id) }
/** 文字，未知给空串 */
export function trustingLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function trustingLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=6） */
export function isTrustingType(id: unknown): boolean { return trustingLevel(id) >= 6 }
/** 全部 NPC id */
export function trustingIds(): string[] { return Object.keys(TRUSTINGS) }
