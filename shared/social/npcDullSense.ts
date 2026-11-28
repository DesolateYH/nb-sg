/**
 * NPC 迟钝 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface DullSense {
  text: string
  level: number
}

export const DULLSENSES: Record<string, DullSense> = {
  huolang: { text: '说几遍才懂。', level: 8 },
  tiejiang: { text: '料敲半天没名堂。', level: 9 },
  xuanshangpai: { text: '告示念完还问。', level: 3 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): DullSense | null => {
  if (!isNpc(id) || !DULLSENSES[id]) return null
  return { ...DULLSENSES[id] }
}

/** 迟钝（副本），未知给 null */
export function dullSenseOf(id: unknown): DullSense | null { return find(id) }
/** 文字，未知给空串 */
export function dullSenseLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function dullSenseLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=6） */
export function isDullSense(id: unknown): boolean { return dullSenseLevel(id) >= 6 }
/** 全部 NPC id */
export function dullSenseIds(): string[] { return Object.keys(DULLSENSES) }
