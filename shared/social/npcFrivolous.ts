/**
 * NPC 轻佻 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Frivolous {
  text: string
  level: number
}

export const FRIVOLOUSSES: Record<string, Frivolous> = {
  huolang: { text: '见人就开玩笑。', level: 8 },
  tiejiang: { text: '炉边哼小调。', level: 7 },
  xuanshangpai: { text: '告示念成顺口溜。', level: 3 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Frivolous | null => {
  if (!isNpc(id) || !FRIVOLOUSSES[id]) return null
  return { ...FRIVOLOUSSES[id] }
}

/** 轻佻（副本），未知给 null */
export function frivolousOf(id: unknown): Frivolous | null { return find(id) }
/** 文字，未知给空串 */
export function frivolousLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function frivolousLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=6） */
export function isFrivolous(id: unknown): boolean { return frivolousLevel(id) >= 6 }
/** 全部 NPC id */
export function frivolousIds(): string[] { return Object.keys(FRIVOLOUSSES) }
