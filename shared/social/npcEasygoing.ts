/**
 * NPC 随和 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Easygoing {
  text: string
  level: number
}

export const EASYGOINGS: Record<string, Easygoing> = {
  huolang: { text: '差不多就行。', level: 8 },
  tiejiang: { text: '料差不多就收。', level: 7 },
  xuanshangpai: { text: '告示差不多就念。', level: 5 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Easygoing | null => {
  if (!isNpc(id) || !EASYGOINGS[id]) return null
  return { ...EASYGOINGS[id] }
}

/** 随和（副本），未知给 null */
export function easygoingOf(id: unknown): Easygoing | null { return find(id) }
/** 文字，未知给空串 */
export function easygoingLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function easygoingLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=6） */
export function isEasygoing(id: unknown): boolean { return easygoingLevel(id) >= 6 }
/** 全部 NPC id */
export function easygoingIds(): string[] { return Object.keys(EASYGOINGS) }
