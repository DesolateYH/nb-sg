/**
 * NPC 感恩 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface GratefulHeart {
  text: string
  level: number
}

export const GRATEFULHEARTS: Record<string, GratefulHeart> = {
  huolang: { text: '记着每一次帮忙。', level: 9 },
  tiejiang: { text: '好料回赠。', level: 6 },
  xuanshangpai: { text: '告示上替人写谢词。', level: 8 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): GratefulHeart | null => {
  if (!isNpc(id) || !GRATEFULHEARTS[id]) return null
  return { ...GRATEFULHEARTS[id] }
}

/** 感恩（副本），未知给 null */
export function gratefulHeartOf(id: unknown): GratefulHeart | null { return find(id) }
/** 文字，未知给空串 */
export function gratefulHeartLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function gratefulHeartLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=7） */
export function isGratefulHeart(id: unknown): boolean { return gratefulHeartLevel(id) >= 7 }
/** 全部 NPC id */
export function gratefulHeartIds(): string[] { return Object.keys(GRATEFULHEARTS) }
