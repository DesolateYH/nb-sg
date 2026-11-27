/**
 * NPC 知足 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Contentment {
  text: string
  level: number
}

export const CONTENTMENTS: Record<string, Contentment> = {
  huolang: { text: '够吃够喝就满足了。', level: 8 },
  tiejiang: { text: '炉子够用就行。', level: 5 },
  xuanshangpai: { text: '告示念完就踏实。', level: 7 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Contentment | null => {
  if (!isNpc(id) || !CONTENTMENTS[id]) return null
  return { ...CONTENTMENTS[id] }
}

/** 知足（副本），未知给 null */
export function contentmentOf(id: unknown): Contentment | null { return find(id) }
/** 文字，未知给空串 */
export function contentmentLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function contentmentLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=6） */
export function isContent(id: unknown): boolean { return contentmentLevel(id) >= 6 }
/** 全部 NPC id */
export function contentmentIds(): string[] { return Object.keys(CONTENTMENTS) }
