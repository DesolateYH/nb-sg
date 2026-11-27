/**
 * NPC 沉稳 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Steadiness {
  text: string
  level: number
}

export const STEADINESSES: Record<string, Steadiness> = {
  huolang: { text: '天塌下来也慢慢理货。', level: 8 },
  tiejiang: { text: '锤子一下是一下。', level: 9 },
  xuanshangpai: { text: '告示一字一句念。', level: 6 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Steadiness | null => {
  if (!isNpc(id) || !STEADINESSES[id]) return null
  return { ...STEADINESSES[id] }
}

/** 沉稳（副本），未知给 null */
export function steadinessOf(id: unknown): Steadiness | null { return find(id) }
/** 文字，未知给空串 */
export function steadinessLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function steadinessLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=7） */
export function isSteady(id: unknown): boolean { return steadinessLevel(id) >= 7 }
/** 全部 NPC id */
export function steadinessIds(): string[] { return Object.keys(STEADINESSES) }
