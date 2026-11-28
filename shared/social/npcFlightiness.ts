/**
 * NPC 轻浮 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Flightiness {
  text: string
  level: number
}

export const FLIGHTINESSES: Record<string, Flightiness> = {
  huolang: { text: '说两句就岔开。', level: 7 },
  tiejiang: { text: '锤子敲得没准。', level: 8 },
  xuanshangpai: { text: '告示念到一半跑题。', level: 3 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Flightiness | null => {
  if (!isNpc(id) || !FLIGHTINESSES[id]) return null
  return { ...FLIGHTINESSES[id] }
}

/** 轻浮（副本），未知给 null */
export function flightinessOf(id: unknown): Flightiness | null { return find(id) }
/** 文字，未知给空串 */
export function flightinessLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function flightinessLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=6） */
export function isFlighty(id: unknown): boolean { return flightinessLevel(id) >= 6 }
/** 全部 NPC id */
export function flightinessIds(): string[] { return Object.keys(FLIGHTINESSES) }
