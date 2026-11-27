/**
 * NPC 坚毅 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Stalwart {
  text: string
  level: number
}

export const STALWARTS: Record<string, Stalwart> = {
  huolang: { text: '风雨里也守着摊。', level: 9 },
  tiejiang: { text: '锤子打到底。', level: 8 },
  xuanshangpai: { text: '碑抄完才歇。', level: 6 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Stalwart | null => {
  if (!isNpc(id) || !STALWARTS[id]) return null
  return { ...STALWARTS[id] }
}

/** 坚毅（副本），未知给 null */
export function stalwartOf(id: unknown): Stalwart | null { return find(id) }
/** 文字，未知给空串 */
export function stalwartLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function stalwartLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=7） */
export function isStalwart(id: unknown): boolean { return stalwartLevel(id) >= 7 }
/** 全部 NPC id */
export function stalwartIds(): string[] { return Object.keys(STALWARTS) }
