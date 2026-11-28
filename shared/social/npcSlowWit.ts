/**
 * NPC 迟钝 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface SlowWit {
  text: string
  level: number
}

export const SLOWWITS: Record<string, SlowWit> = {
  huolang: { text: '说了三遍才听懂。', level: 7 },
  tiejiang: { text: '矿就在脚边还没看见。', level: 8 },
  xuanshangpai: { text: '告示念完还问写的什么。', level: 3 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): SlowWit | null => {
  if (!isNpc(id) || !SLOWWITS[id]) return null
  return { ...SLOWWITS[id] }
}

/** 迟钝（副本），未知给 null */
export function slowwitOf(id: unknown): SlowWit | null { return find(id) }
/** 文字，未知给空串 */
export function slowwitLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function slowwitLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=6） */
export function isSlowWitted(id: unknown): boolean { return slowwitLevel(id) >= 6 }
/** 全部 NPC id */
export function slowwitIds(): string[] { return Object.keys(SLOWWITS) }
