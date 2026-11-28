/**
 * NPC 脆弱 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Fragility {
  text: string
  level: number
}

export const FRAGILITIES: Record<string, Fragility> = {
  huolang: { text: '一句重话就低下头。', level: 8 },
  tiejiang: { text: '炉温差一点就发火。', level: 7 },
  xuanshangpai: { text: '告示被人碰倒就发愁。', level: 3 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Fragility | null => {
  if (!isNpc(id) || !FRAGILITIES[id]) return null
  return { ...FRAGILITIES[id] }
}

/** 脆弱（副本），未知给 null */
export function fragilityOf(id: unknown): Fragility | null { return find(id) }
/** 文字，未知给空串 */
export function fragilityLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function fragilityLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=6） */
export function isFragile(id: unknown): boolean { return fragilityLevel(id) >= 6 }
/** 全部 NPC id */
export function fragilityIds(): string[] { return Object.keys(FRAGILITIES) }
