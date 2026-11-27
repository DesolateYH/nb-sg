/**
 * NPC 从容 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface ComposedMind {
  text: string
  level: number
}

export const COMPOSEDMINDS: Record<string, ComposedMind> = {
  huolang: { text: '先想清楚再动手。', level: 9 },
  tiejiang: { text: '炉子乱了也慢慢收拾。', level: 8 },
  xuanshangpai: { text: '告示贴歪了也从容重贴。', level: 6 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): ComposedMind | null => {
  if (!isNpc(id) || !COMPOSEDMINDS[id]) return null
  return { ...COMPOSEDMINDS[id] }
}

/** 从容（副本），未知给 null */
export function composedMindOf(id: unknown): ComposedMind | null { return find(id) }
/** 文字，未知给空串 */
export function composedMindLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function composedMindLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=7） */
export function isComposedMind(id: unknown): boolean { return composedMindLevel(id) >= 7 }
/** 全部 NPC id */
export function composedMindIds(): string[] { return Object.keys(COMPOSEDMINDS) }
