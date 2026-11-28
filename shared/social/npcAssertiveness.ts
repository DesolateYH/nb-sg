/**
 * NPC 果断 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Assertiveness {
  text: string
  level: number
}

export const ASSERTIVENESSES: Record<string, Assertiveness> = {
  huolang: { text: '看准就买不讨价。', level: 9 },
  tiejiang: { text: '选好料立刻下锤。', level: 6 },
  xuanshangpai: { text: '告示一眼定接不接。', level: 7 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Assertiveness | null => {
  if (!isNpc(id) || !ASSERTIVENESSES[id]) return null
  return { ...ASSERTIVENESSES[id] }
}

/** 果断（副本），未知给 null */
export function assertivenessOf(id: unknown): Assertiveness | null { return find(id) }
/** 文字，未知给空串 */
export function assertivenessLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function assertivenessLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=7） */
export function isAssertive(id: unknown): boolean { return assertivenessLevel(id) >= 7 }
/** 全部 NPC id */
export function assertivenessIds(): string[] { return Object.keys(ASSERTIVENESSES) }
