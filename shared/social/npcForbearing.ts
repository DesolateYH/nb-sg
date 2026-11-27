/**
 * NPC 隐忍 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Forbearing {
  text: string
  level: number
}

export const FORBEARINGS: Record<string, Forbearing> = {
  huolang: { text: '被压价也忍着。', level: 9 },
  tiejiang: { text: '学徒失手也不发火。', level: 8 },
  xuanshangpai: { text: '告示被改也重贴。', level: 6 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Forbearing | null => {
  if (!isNpc(id) || !FORBEARINGS[id]) return null
  return { ...FORBEARINGS[id] }
}

/** 隐忍（副本），未知给 null */
export function forbearingOf(id: unknown): Forbearing | null { return find(id) }
/** 文字，未知给空串 */
export function forbearingLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function forbearingLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=7） */
export function isForbearing(id: unknown): boolean { return forbearingLevel(id) >= 7 }
/** 全部 NPC id */
export function forbearingIds(): string[] { return Object.keys(FORBEARINGS) }
