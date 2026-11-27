/**
 * NPC 冲动 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Impulsiveness {
  text: string
  level: number
}

export const IMPULSIVENESSES: Record<string, Impulsiveness> = {
  huolang: { text: '听见好价就脱手。', level: 8 },
  tiejiang: { text: '料没看准就下锤。', level: 7 },
  xuanshangpai: { text: '告示没读完就接活。', level: 3 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Impulsiveness | null => {
  if (!isNpc(id) || !IMPULSIVENESSES[id]) return null
  return { ...IMPULSIVENESSES[id] }
}

/** 冲动（副本），未知给 null */
export function impulsivenessOf(id: unknown): Impulsiveness | null { return find(id) }
/** 文字，未知给空串 */
export function impulsivenessLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function impulsivenessLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=6） */
export function isImpulsive(id: unknown): boolean { return impulsivenessLevel(id) >= 6 }
/** 全部 NPC id */
export function impulsivenessIds(): string[] { return Object.keys(IMPULSIVENESSES) }
