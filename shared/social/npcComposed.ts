/**
 * NPC 镇定 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Composed {
  text: string
  level: number
}

export const COMPOSEDS: Record<string, Composed> = {
  huolang: { text: '出事也不慌。', level: 9 },
  tiejiang: { text: '炉子灭了慢慢点。', level: 8 },
  xuanshangpai: { text: '告示被吹跑也不急。', level: 6 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Composed | null => {
  if (!isNpc(id) || !COMPOSEDS[id]) return null
  return { ...COMPOSEDS[id] }
}

/** 镇定（副本），未知给 null */
export function composedOf(id: unknown): Composed | null { return find(id) }
/** 文字，未知给空串 */
export function composedLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function composedLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=7） */
export function isComposed(id: unknown): boolean { return composedLevel(id) >= 7 }
/** 全部 NPC id */
export function composedIds(): string[] { return Object.keys(COMPOSEDS) }
