/**
 * NPC 吝啬 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Stingy {
  text: string
  level: number
}

export const STINGIES: Record<string, Stingy> = {
  huolang: { text: '好货藏起来。', level: 8 },
  tiejiang: { text: '料一点不肯借。', level: 9 },
  xuanshangpai: { text: '告示上的好处不让人。', level: 3 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Stingy | null => {
  if (!isNpc(id) || !STINGIES[id]) return null
  return { ...STINGIES[id] }
}

/** 吝啬（副本），未知给 null */
export function stingyOf(id: unknown): Stingy | null { return find(id) }
/** 文字，未知给空串 */
export function stingyLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function stingyLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=6） */
export function isStingy(id: unknown): boolean { return stingyLevel(id) >= 6 }
/** 全部 NPC id */
export function stingyIds(): string[] { return Object.keys(STINGIES) }
