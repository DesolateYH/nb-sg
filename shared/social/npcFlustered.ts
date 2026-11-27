/**
 * NPC 慌乱 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Flustered {
  text: string
  level: number
}

export const FLUSTEREDS: Record<string, Flustered> = {
  huolang: { text: '一急就出错。', level: 8 },
  tiejiang: { text: '炉子一乱就砸东西。', level: 7 },
  xuanshangpai: { text: '告示一歪就手忙脚乱。', level: 3 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Flustered | null => {
  if (!isNpc(id) || !FLUSTEREDS[id]) return null
  return { ...FLUSTEREDS[id] }
}

/** 慌乱（副本），未知给 null */
export function flusteredOf(id: unknown): Flustered | null { return find(id) }
/** 文字，未知给空串 */
export function flusteredLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function flusteredLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=6） */
export function isFlustered(id: unknown): boolean { return flusteredLevel(id) >= 6 }
/** 全部 NPC id */
export function flusteredIds(): string[] { return Object.keys(FLUSTEREDS) }
