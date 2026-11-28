/**
 * NPC 固执 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Stubborn {
  text: string
  level: number
}

export const STUBBORNS: Record<string, Stubborn> = {
  huolang: { text: '认准的价一分不让。', level: 9 },
  tiejiang: { text: '说好的料绝不换。', level: 8 },
  xuanshangpai: { text: '碑上的字说怎样就怎样。', level: 6 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Stubborn | null => {
  if (!isNpc(id) || !STUBBORNS[id]) return null
  return { ...STUBBORNS[id] }
}

/** 固执（副本），未知给 null */
export function stubbornOf(id: unknown): Stubborn | null { return find(id) }
/** 文字，未知给空串 */
export function stubbornLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function stubbornLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=7） */
export function isStubbornType(id: unknown): boolean { return stubbornLevel(id) >= 7 }
/** 全部 NPC id */
export function stubbornIds(): string[] { return Object.keys(STUBBORNS) }
