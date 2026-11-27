/**
 * NPC 乖戾 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Surly {
  text: string
  level: number
}

export const SURLIES: Record<string, Surly> = {
  huolang: { text: '谁来都先瞪一眼。', level: 8 },
  tiejiang: { text: '炉边不许人靠近。', level: 9 },
  xuanshangpai: { text: '告示念完就赶人。', level: 3 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Surly | null => {
  if (!isNpc(id) || !SURLIES[id]) return null
  return { ...SURLIES[id] }
}

/** 乖戾（副本），未知给 null */
export function surlyOf(id: unknown): Surly | null { return find(id) }
/** 文字，未知给空串 */
export function surlyLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function surlyLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=6） */
export function isSurly(id: unknown): boolean { return surlyLevel(id) >= 6 }
/** 全部 NPC id */
export function surlyIds(): string[] { return Object.keys(SURLIES) }
