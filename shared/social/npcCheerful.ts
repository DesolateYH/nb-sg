/**
 * NPC 开朗 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Cheerful {
  text: string
  level: number
}

export const CHEERFULS: Record<string, Cheerful> = {
  huolang: { text: '老远就笑着招呼。', level: 9 },
  tiejiang: { text: '锤子敲得欢。', level: 6 },
  xuanshangpai: { text: '告示念得眉开眼笑。', level: 8 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Cheerful | null => {
  if (!isNpc(id) || !CHEERFULS[id]) return null
  return { ...CHEERFULS[id] }
}

/** 开朗（副本），未知给 null */
export function cheerfulOf(id: unknown): Cheerful | null { return find(id) }
/** 文字，未知给空串 */
export function cheerfulLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function cheerfulLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=7） */
export function isCheerfulType(id: unknown): boolean { return cheerfulLevel(id) >= 7 }
/** 全部 NPC id */
export function cheerfulIds(): string[] { return Object.keys(CHEERFULS) }
