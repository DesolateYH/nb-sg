/**
 * NPC 公道 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Fairness {
  text: string
  level: number
}

export const FAIRNESSES: Record<string, Fairness> = {
  huolang: { text: '秤对谁都一样。', level: 9 },
  tiejiang: { text: '料按成色定价不看人。', level: 7 },
  xuanshangpai: { text: '告示对谁都一视同仁。', level: 8 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Fairness | null => {
  if (!isNpc(id) || !FAIRNESSES[id]) return null
  return { ...FAIRNESSES[id] }
}

/** 公道（副本），未知给 null */
export function fairnessOf(id: unknown): Fairness | null { return find(id) }
/** 文字，未知给空串 */
export function fairnessLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function fairnessLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=7） */
export function isFair(id: unknown): boolean { return fairnessLevel(id) >= 7 }
/** 全部 NPC id */
export function fairnessIds(): string[] { return Object.keys(FAIRNESSES) }
