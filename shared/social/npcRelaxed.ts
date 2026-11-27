/**
 * NPC 松弛 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Relaxed {
  text: string
  level: number
}

export const RELAXEDS: Record<string, Relaxed> = {
  huolang: { text: '差不多就得。', level: 8 },
  tiejiang: { text: '炉温差不多就打。', level: 7 },
  xuanshangpai: { text: '告示写了就行。', level: 3 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Relaxed | null => {
  if (!isNpc(id) || !RELAXEDS[id]) return null
  return { ...RELAXEDS[id] }
}

/** 松弛（副本），未知给 null */
export function relaxedOf(id: unknown): Relaxed | null { return find(id) }
/** 文字，未知给空串 */
export function relaxedLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function relaxedLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=6） */
export function isRelaxed(id: unknown): boolean { return relaxedLevel(id) >= 6 }
/** 全部 NPC id */
export function relaxedIds(): string[] { return Object.keys(RELAXEDS) }
