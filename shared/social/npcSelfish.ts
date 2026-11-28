/**
 * NPC 自私 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Selfish {
  text: string
  level: number
}

export const SELFISHES: Record<string, Selfish> = {
  huolang: { text: '好货只留自己。', level: 8 },
  tiejiang: { text: '料只顾自己打。', level: 9 },
  xuanshangpai: { text: '告示上的好事先想着自己。', level: 3 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Selfish | null => {
  if (!isNpc(id) || !SELFISHES[id]) return null
  return { ...SELFISHES[id] }
}

/** 自私（副本），未知给 null */
export function selfishOf(id: unknown): Selfish | null { return find(id) }
/** 文字，未知给空串 */
export function selfishLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function selfishLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=6） */
export function isSelfish(id: unknown): boolean { return selfishLevel(id) >= 6 }
/** 全部 NPC id */
export function selfishIds(): string[] { return Object.keys(SELFISHES) }
