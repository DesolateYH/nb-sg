/**
 * NPC 节俭 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Frugality {
  text: string
  level: number
}

export const FRUGALITIES: Record<string, Frugality> = {
  huolang: { text: '一盏灯只点半宿。', level: 6 },
  tiejiang: { text: '铁屑也要扫起来回炉。', level: 9 },
  xuanshangpai: { text: '告示纸翻来覆去用。', level: 8 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Frugality | null => {
  if (!isNpc(id) || !FRUGALITIES[id]) return null
  return { ...FRUGALITIES[id] }
}

/** 节俭（副本），未知给 null */
export function frugalityOf(id: unknown): Frugality | null { return find(id) }
/** 文字，未知给空串 */
export function frugalityLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function frugalityLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=7） */
export function isFrugal(id: unknown): boolean { return frugalityLevel(id) >= 7 }
/** 全部 NPC id */
export function frugalityIds(): string[] { return Object.keys(FRUGALITIES) }
