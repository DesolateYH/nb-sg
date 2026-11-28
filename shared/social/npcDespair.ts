/**
 * NPC 绝望 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Despair {
  text: string
  level: number
}

export const DESPAIRS: Record<string, Despair> = {
  huolang: { text: '觉得这摊迟早关。', level: 8 },
  tiejiang: { text: '炉子灭了也懒得点。', level: 9 },
  xuanshangpai: { text: '告示贴了也没人看。', level: 3 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Despair | null => {
  if (!isNpc(id) || !DESPAIRS[id]) return null
  return { ...DESPAIRS[id] }
}

/** 绝望（副本），未知给 null */
export function despairOf(id: unknown): Despair | null { return find(id) }
/** 文字，未知给空串 */
export function despairLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function despairLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=6） */
export function isDespairing(id: unknown): boolean { return despairLevel(id) >= 6 }
/** 全部 NPC id */
export function despairIds(): string[] { return Object.keys(DESPAIRS) }
