/**
 * NPC 顽皮 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Playfulness {
  text: string
  level: number
}

export const PLAYFULNESSES: Record<string, Playfulness> = {
  huolang: { text: '拿秤杆逗小孩。', level: 8 },
  tiejiang: { text: '在炉边画小人。', level: 5 },
  xuanshangpai: { text: '告示边角画鬼脸。', level: 7 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Playfulness | null => {
  if (!isNpc(id) || !PLAYFULNESSES[id]) return null
  return { ...PLAYFULNESSES[id] }
}

/** 顽皮（副本），未知给 null */
export function playfulnessOf(id: unknown): Playfulness | null { return find(id) }
/** 文字，未知给空串 */
export function playfulnessLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function playfulnessLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=6） */
export function isPlayful(id: unknown): boolean { return playfulnessLevel(id) >= 6 }
/** 全部 NPC id */
export function playfulnessIds(): string[] { return Object.keys(PLAYFULNESSES) }
