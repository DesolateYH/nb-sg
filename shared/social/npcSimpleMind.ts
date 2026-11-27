/**
 * NPC 头脑简单 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface SimpleMind {
  text: string
  level: number
}

export const SIMPLEMINDS: Record<string, SimpleMind> = {
  huolang: { text: '说三遍才懂。', level: 8 },
  tiejiang: { text: '料怎么打都要问。', level: 9 },
  xuanshangpai: { text: '告示念完还问写的什么。', level: 3 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): SimpleMind | null => {
  if (!isNpc(id) || !SIMPLEMINDS[id]) return null
  return { ...SIMPLEMINDS[id] }
}

/** 头脑简单（副本），未知给 null */
export function simpleMindOf(id: unknown): SimpleMind | null { return find(id) }
/** 文字，未知给空串 */
export function simpleMindLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function simpleMindLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=6） */
export function isSimpleMind(id: unknown): boolean { return simpleMindLevel(id) >= 6 }
/** 全部 NPC id */
export function simpleMindIds(): string[] { return Object.keys(SIMPLEMINDS) }
