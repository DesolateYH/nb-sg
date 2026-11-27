/**
 * NPC 积极 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Positive {
  text: string
  level: number
}

export const POSITIVES: Record<string, Positive> = {
  huolang: { text: '主动招呼客人。', level: 9 },
  tiejiang: { text: '主动添柴。', level: 6 },
  xuanshangpai: { text: '主动贴新告示。', level: 8 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Positive | null => {
  if (!isNpc(id) || !POSITIVES[id]) return null
  return { ...POSITIVES[id] }
}

/** 积极（副本），未知给 null */
export function positiveOf(id: unknown): Positive | null { return find(id) }
/** 文字，未知给空串 */
export function positiveLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function positiveLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=7） */
export function isPositive(id: unknown): boolean { return positiveLevel(id) >= 7 }
/** 全部 NPC id */
export function positiveIds(): string[] { return Object.keys(POSITIVES) }
