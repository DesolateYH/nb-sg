/**
 * NPC 满足感 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Contentedness {
  text: string
  level: number
}

export const CONTENTEDNESSES: Record<string, Contentedness> = {
  huolang: { text: '今天卖够了就收摊。', level: 9 },
  tiejiang: { text: '炉子顺手就满足了。', level: 6 },
  xuanshangpai: { text: '告示念完就该歇了。', level: 8 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Contentedness | null => {
  if (!isNpc(id) || !CONTENTEDNESSES[id]) return null
  return { ...CONTENTEDNESSES[id] }
}

/** 满足感（副本），未知给 null */
export function contentednessOf(id: unknown): Contentedness | null { return find(id) }
/** 文字，未知给空串 */
export function contentednessLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function contentednessLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=7） */
export function isContentType(id: unknown): boolean { return contentednessLevel(id) >= 7 }
/** 全部 NPC id */
export function contentednessIds(): string[] { return Object.keys(CONTENTEDNESSES) }
