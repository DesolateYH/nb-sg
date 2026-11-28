/**
 * NPC 走神 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Absentminded {
  text: string
  level: number
}

export const ABSENTMINDEDS: Record<string, Absentminded> = {
  huolang: { text: '问话半天才回。', level: 8 },
  tiejiang: { text: '锤子举着发呆。', level: 9 },
  xuanshangpai: { text: '告示念着念着停了。', level: 3 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Absentminded | null => {
  if (!isNpc(id) || !ABSENTMINDEDS[id]) return null
  return { ...ABSENTMINDEDS[id] }
}

/** 走神（副本），未知给 null */
export function absentmindedOf(id: unknown): Absentminded | null { return find(id) }
/** 文字，未知给空串 */
export function absentmindedLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function absentmindedLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=6） */
export function isAbsentminded(id: unknown): boolean { return absentmindedLevel(id) >= 6 }
/** 全部 NPC id */
export function absentmindedIds(): string[] { return Object.keys(ABSENTMINDEDS) }
