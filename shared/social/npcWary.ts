/**
 * NPC 警惕 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Wary {
  text: string
  level: number
}

export const WARIES: Record<string, Wary> = {
  huolang: { text: '陌生客多问两句。', level: 9 },
  tiejiang: { text: '料来路不明就退。', level: 8 },
  xuanshangpai: { text: '告示没盖章不信。', level: 6 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Wary | null => {
  if (!isNpc(id) || !WARIES[id]) return null
  return { ...WARIES[id] }
}

/** 警惕（副本），未知给 null */
export function waryOf(id: unknown): Wary | null { return find(id) }
/** 文字，未知给空串 */
export function waryLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function waryLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=7） */
export function isWary(id: unknown): boolean { return waryLevel(id) >= 7 }
/** 全部 NPC id */
export function waryIds(): string[] { return Object.keys(WARIES) }
