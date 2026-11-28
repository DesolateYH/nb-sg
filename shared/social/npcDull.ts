/**
 * NPC 木讷 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Dull {
  text: string
  level: number
}

export const DULLS: Record<string, Dull> = {
  huolang: { text: '半天接不上话。', level: 8 },
  tiejiang: { text: '锤子敲了半天没名堂。', level: 9 },
  xuanshangpai: { text: '告示照本念不会讲。', level: 3 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Dull | null => {
  if (!isNpc(id) || !DULLS[id]) return null
  return { ...DULLS[id] }
}

/** 木讷（副本），未知给 null */
export function dullOf(id: unknown): Dull | null { return find(id) }
/** 文字，未知给空串 */
export function dullLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function dullLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=6） */
export function isDull(id: unknown): boolean { return dullLevel(id) >= 6 }
/** 全部 NPC id */
export function dullIds(): string[] { return Object.keys(DULLS) }
