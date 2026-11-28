/**
 * NPC 娇气 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Delicate {
  text: string
  level: number
}

export const DELICATES: Record<string, Delicate> = {
  huolang: { text: '天冷就不开摊。', level: 8 },
  tiejiang: { text: '炉子热点就躲。', level: 7 },
  xuanshangpai: { text: '告示远一点就不送。', level: 3 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Delicate | null => {
  if (!isNpc(id) || !DELICATES[id]) return null
  return { ...DELICATES[id] }
}

/** 娇气（副本），未知给 null */
export function delicateOf(id: unknown): Delicate | null { return find(id) }
/** 文字，未知给空串 */
export function delicateLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function delicateLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=6） */
export function isDelicate(id: unknown): boolean { return delicateLevel(id) >= 6 }
/** 全部 NPC id */
export function delicateIds(): string[] { return Object.keys(DELICATES) }
