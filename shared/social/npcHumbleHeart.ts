/**
 * NPC 虚心 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface HumbleHeart {
  text: string
  level: number
}

export const HUMBLEHEARTS: Record<string, HumbleHeart> = {
  huolang: { text: '总说自己还差得远。', level: 9 },
  tiejiang: { text: '手艺不敢自夸。', level: 8 },
  xuanshangpai: { text: '告示说是抄前人的。', level: 6 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): HumbleHeart | null => {
  if (!isNpc(id) || !HUMBLEHEARTS[id]) return null
  return { ...HUMBLEHEARTS[id] }
}

/** 虚心（副本），未知给 null */
export function humbleHeartOf(id: unknown): HumbleHeart | null { return find(id) }
/** 文字，未知给空串 */
export function humbleHeartLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function humbleHeartLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=7） */
export function isHumbleHeart(id: unknown): boolean { return humbleHeartLevel(id) >= 7 }
/** 全部 NPC id */
export function humbleHeartIds(): string[] { return Object.keys(HUMBLEHEARTS) }
