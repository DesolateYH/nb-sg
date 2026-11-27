/**
 * NPC 心不在焉 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface FlightyMind {
  text: string
  level: number
}

export const FLIGHTYMINDS: Record<string, FlightyMind> = {
  huolang: { text: '话听一半就走神。', level: 8 },
  tiejiang: { text: '锤子举着发呆。', level: 7 },
  xuanshangpai: { text: '告示念着念着看别处。', level: 3 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): FlightyMind | null => {
  if (!isNpc(id) || !FLIGHTYMINDS[id]) return null
  return { ...FLIGHTYMINDS[id] }
}

/** 心不在焉（副本），未知给 null */
export function flightyMindOf(id: unknown): FlightyMind | null { return find(id) }
/** 文字，未知给空串 */
export function flightyMindLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function flightyMindLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=6） */
export function isFlightyMind(id: unknown): boolean { return flightyMindLevel(id) >= 6 }
/** 全部 NPC id */
export function flightyMindIds(): string[] { return Object.keys(FLIGHTYMINDS) }
