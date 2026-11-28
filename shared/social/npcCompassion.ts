/**
 * NPC 怜悯心 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Compassion {
  text: string
  level: number
}

export const COMPASSIONS: Record<string, Compassion> = {
  huolang: { text: '见人难就少收几文。', level: 9 },
  tiejiang: { text: '学徒做坏了也不骂。', level: 6 },
  xuanshangpai: { text: '告示上有难处就多念一句。', level: 8 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Compassion | null => {
  if (!isNpc(id) || !COMPASSIONS[id]) return null
  return { ...COMPASSIONS[id] }
}

/** 怜悯心（副本），未知给 null */
export function compassionOf(id: unknown): Compassion | null { return find(id) }
/** 文字，未知给空串 */
export function compassionLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function compassionLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=7） */
export function isCompassionate(id: unknown): boolean { return compassionLevel(id) >= 7 }
/** 全部 NPC id */
export function compassionIds(): string[] { return Object.keys(COMPASSIONS) }
