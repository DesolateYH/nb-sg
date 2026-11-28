/**
 * NPC 不屈 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface TenaciousWill {
  text: string
  level: number
}

export const TENACIOUSWILLS: Record<string, TenaciousWill> = {
  huolang: { text: '压价压到底也不松口。', level: 9 },
  tiejiang: { text: '料坏也不认。', level: 8 },
  xuanshangpai: { text: '告示难也接。', level: 6 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): TenaciousWill | null => {
  if (!isNpc(id) || !TENACIOUSWILLS[id]) return null
  return { ...TENACIOUSWILLS[id] }
}

/** 不屈（副本），未知给 null */
export function tenaciousWillOf(id: unknown): TenaciousWill | null { return find(id) }
/** 文字，未知给空串 */
export function tenaciousWillLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function tenaciousWillLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=7） */
export function isTenaciousWill(id: unknown): boolean { return tenaciousWillLevel(id) >= 7 }
/** 全部 NPC id */
export function tenaciousWillIds(): string[] { return Object.keys(TENACIOUSWILLS) }
