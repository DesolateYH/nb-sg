/**
 * NPC 不满 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Dissatisfaction {
  text: string
  level: number
}

export const DISSATISFACTIONS: Record<string, Dissatisfaction> = {
  huolang: { text: '总嫌货卖得不够。', level: 8 },
  tiejiang: { text: '料差一点就不满意。', level: 9 },
  xuanshangpai: { text: '告示写得不细就皱眉。', level: 3 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Dissatisfaction | null => {
  if (!isNpc(id) || !DISSATISFACTIONS[id]) return null
  return { ...DISSATISFACTIONS[id] }
}

/** 不满（副本），未知给 null */
export function dissatisfactionOf(id: unknown): Dissatisfaction | null { return find(id) }
/** 文字，未知给空串 */
export function dissatisfactionLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function dissatisfactionLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=6） */
export function isDissatisfied(id: unknown): boolean { return dissatisfactionLevel(id) >= 6 }
/** 全部 NPC id */
export function dissatisfactionIds(): string[] { return Object.keys(DISSATISFACTIONS) }
