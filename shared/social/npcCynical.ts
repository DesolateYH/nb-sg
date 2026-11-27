/**
 * NPC 愤世嫉俗 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Cynical {
  text: string
  level: number
}

export const CYNICALS: Record<string, Cynical> = {
  huolang: { text: '谁的话都不信。', level: 8 },
  tiejiang: { text: '料再好也挑刺。', level: 9 },
  xuanshangpai: { text: '告示念完就冷笑。', level: 3 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Cynical | null => {
  if (!isNpc(id) || !CYNICALS[id]) return null
  return { ...CYNICALS[id] }
}

/** 愤世嫉俗（副本），未知给 null */
export function cynicalOf(id: unknown): Cynical | null { return find(id) }
/** 文字，未知给空串 */
export function cynicalLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function cynicalLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=6） */
export function isCynical(id: unknown): boolean { return cynicalLevel(id) >= 6 }
/** 全部 NPC id */
export function cynicalIds(): string[] { return Object.keys(CYNICALS) }
