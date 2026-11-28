/**
 * NPC 勤俭 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface FrugalMind {
  text: string
  level: number
}

export const FRUGALMINDS: Record<string, FrugalMind> = {
  huolang: { text: '一文钱掰两半花。', level: 9 },
  tiejiang: { text: '铁屑都回炉。', level: 8 },
  xuanshangpai: { text: '告示纸正反用。', level: 6 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): FrugalMind | null => {
  if (!isNpc(id) || !FRUGALMINDS[id]) return null
  return { ...FRUGALMINDS[id] }
}

/** 勤俭（副本），未知给 null */
export function frugalMindOf(id: unknown): FrugalMind | null { return find(id) }
/** 文字，未知给空串 */
export function frugalMindLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function frugalMindLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=7） */
export function isFrugalMind(id: unknown): boolean { return frugalMindLevel(id) >= 7 }
/** 全部 NPC id */
export function frugalMindIds(): string[] { return Object.keys(FRUGALMINDS) }
