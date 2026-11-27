/**
 * NPC 洁癖 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface NeatFreak {
  text: string
  level: number
}

export const NEATFREAKS: Record<string, NeatFreak> = {
  huolang: { text: '摊布一天洗两遍。', level: 9 },
  tiejiang: { text: '炉边不许有灰。', level: 8 },
  xuanshangpai: { text: '告示要用镇纸压平。', level: 6 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): NeatFreak | null => {
  if (!isNpc(id) || !NEATFREAKS[id]) return null
  return { ...NEATFREAKS[id] }
}

/** 洁癖（副本），未知给 null */
export function neatFreakOf(id: unknown): NeatFreak | null { return find(id) }
/** 文字，未知给空串 */
export function neatFreakLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function neatFreakLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=7） */
export function isNeatFreak(id: unknown): boolean { return neatFreakLevel(id) >= 7 }
/** 全部 NPC id */
export function neatFreakIds(): string[] { return Object.keys(NEATFREAKS) }
