/**
 * NPC 坚定 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Staunch {
  text: string
  level: number
}

export const STAUNCHES: Record<string, Staunch> = {
  huolang: { text: '说一不二。', level: 9 },
  tiejiang: { text: '炉子认准的火候不改。', level: 8 },
  xuanshangpai: { text: '告示接了就干到底。', level: 6 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Staunch | null => {
  if (!isNpc(id) || !STAUNCHES[id]) return null
  return { ...STAUNCHES[id] }
}

/** 坚定（副本），未知给 null */
export function staunchOf(id: unknown): Staunch | null { return find(id) }
/** 文字，未知给空串 */
export function staunchLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function staunchLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=7） */
export function isStaunch(id: unknown): boolean { return staunchLevel(id) >= 7 }
/** 全部 NPC id */
export function staunchIds(): string[] { return Object.keys(STAUNCHES) }
