/**
 * NPC 自傲 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Pridefulness {
  text: string
  level: number
}

export const PRIDEFULNESSES: Record<string, Pridefulness> = {
  huolang: { text: '总说自己的货最好。', level: 9 },
  tiejiang: { text: '兵器打完先自夸。', level: 8 },
  xuanshangpai: { text: '告示念完说没人比他清楚。', level: 6 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Pridefulness | null => {
  if (!isNpc(id) || !PRIDEFULNESSES[id]) return null
  return { ...PRIDEFULNESSES[id] }
}

/** 自傲（副本），未知给 null */
export function pridefulnessOf(id: unknown): Pridefulness | null { return find(id) }
/** 文字，未知给空串 */
export function pridefulnessLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function pridefulnessLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=7） */
export function isPrideful(id: unknown): boolean { return pridefulnessLevel(id) >= 7 }
/** 全部 NPC id */
export function pridefulnessIds(): string[] { return Object.keys(PRIDEFULNESSES) }
