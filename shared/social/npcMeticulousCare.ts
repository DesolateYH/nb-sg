/**
 * NPC 精细 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface MeticulousCare {
  text: string
  level: number
}

export const METICULOUSCARES: Record<string, MeticulousCare> = {
  huolang: { text: '每个结都打两遍。', level: 9 },
  tiejiang: { text: '炉温一度一度地盯。', level: 8 },
  xuanshangpai: { text: '告示每个字都描。', level: 6 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): MeticulousCare | null => {
  if (!isNpc(id) || !METICULOUSCARES[id]) return null
  return { ...METICULOUSCARES[id] }
}

/** 精细（副本），未知给 null */
export function meticulousCareOf(id: unknown): MeticulousCare | null { return find(id) }
/** 文字，未知给空串 */
export function meticulousCareLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function meticulousCareLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=7） */
export function isMeticulousCare(id: unknown): boolean { return meticulousCareLevel(id) >= 7 }
/** 全部 NPC id */
export function meticulousCareIds(): string[] { return Object.keys(METICULOUSCARES) }
