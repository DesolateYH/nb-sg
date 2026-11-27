/**
 * NPC 可靠 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Reliability {
  text: string
  level: number
}

export const RELIABILITIES: Record<string, Reliability> = {
  huolang: { text: '说好的价不改。', level: 9 },
  tiejiang: { text: '答应打的剑从不拖。', level: 8 },
  xuanshangpai: { text: '告示上的事件件有回音。', level: 7 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Reliability | null => {
  if (!isNpc(id) || !RELIABILITIES[id]) return null
  return { ...RELIABILITIES[id] }
}

/** 可靠（副本），未知给 null */
export function reliabilityOf(id: unknown): Reliability | null { return find(id) }
/** 文字，未知给空串 */
export function reliabilityLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function reliabilityLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=7） */
export function isReliable(id: unknown): boolean { return reliabilityLevel(id) >= 7 }
/** 全部 NPC id */
export function reliabilityIds(): string[] { return Object.keys(RELIABILITIES) }
