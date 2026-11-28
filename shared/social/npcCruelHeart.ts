/**
 * NPC 狠心 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface CruelHeart {
  text: string
  level: number
}

export const CRUELHEARTS: Record<string, CruelHeart> = {
  huolang: { text: '见人难也不管。', level: 8 },
  tiejiang: { text: '学徒失手就赶。', level: 9 },
  xuanshangpai: { text: '告示上的苦处当没看见。', level: 3 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): CruelHeart | null => {
  if (!isNpc(id) || !CRUELHEARTS[id]) return null
  return { ...CRUELHEARTS[id] }
}

/** 狠心（副本），未知给 null */
export function cruelHeartOf(id: unknown): CruelHeart | null { return find(id) }
/** 文字，未知给空串 */
export function cruelHeartLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function cruelHeartLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=6） */
export function isCruelHeart(id: unknown): boolean { return cruelHeartLevel(id) >= 6 }
/** 全部 NPC id */
export function cruelHeartIds(): string[] { return Object.keys(CRUELHEARTS) }
