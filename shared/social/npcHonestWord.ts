/**
 * NPC 实话 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface HonestWord {
  text: string
  level: number
}

export const HONESTWORDS: Record<string, HonestWord> = {
  huolang: { text: '缺斤少两绝不做。', level: 9 },
  tiejiang: { text: '料有问题先说。', level: 8 },
  xuanshangpai: { text: '告示看不懂就说不懂。', level: 6 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): HonestWord | null => {
  if (!isNpc(id) || !HONESTWORDS[id]) return null
  return { ...HONESTWORDS[id] }
}

/** 实话（副本），未知给 null */
export function honestWordOf(id: unknown): HonestWord | null { return find(id) }
/** 文字，未知给空串 */
export function honestWordLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function honestWordLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=7） */
export function isHonestWord(id: unknown): boolean { return honestWordLevel(id) >= 7 }
/** 全部 NPC id */
export function honestWordIds(): string[] { return Object.keys(HONESTWORDS) }
