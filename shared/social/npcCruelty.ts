/**
 * NPC 残酷 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Cruelty {
  text: string
  level: number
}

export const CRUELTIES: Record<string, Cruelty> = {
  huolang: { text: '缺斤少两还笑。', level: 8 },
  tiejiang: { text: '学徒做坏就赶走。', level: 9 },
  xuanshangpai: { text: '告示上写着苦处也照念不误。', level: 3 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Cruelty | null => {
  if (!isNpc(id) || !CRUELTIES[id]) return null
  return { ...CRUELTIES[id] }
}

/** 残酷（副本），未知给 null */
export function crueltyOf(id: unknown): Cruelty | null { return find(id) }
/** 文字，未知给空串 */
export function crueltyLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function crueltyLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=6） */
export function isCruel(id: unknown): boolean { return crueltyLevel(id) >= 6 }
/** 全部 NPC id */
export function crueltyIds(): string[] { return Object.keys(CRUELTIES) }
