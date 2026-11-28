/**
 * NPC 狡黠 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Cunning {
  text: string
  level: number
}

export const CUNNINGS: Record<string, Cunning> = {
  huolang: { text: '报价总留一分余地。', level: 7 },
  tiejiang: { text: '挑料时专拣能讲价的。', level: 5 },
  xuanshangpai: { text: '告示边角的小字看得最仔细。', level: 6 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Cunning | null => {
  if (!isNpc(id) || !CUNNINGS[id]) return null
  return { ...CUNNINGS[id] }
}

/** 狡黠（副本），未知给 null */
export function cunningOf(id: unknown): Cunning | null { return find(id) }
/** 文字，未知给空串 */
export function cunningLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function cunningLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=7） */
export function isCunning(id: unknown): boolean { return cunningLevel(id) >= 7 }
/** 全部 NPC id */
export function cunningIds(): string[] { return Object.keys(CUNNINGS) }
