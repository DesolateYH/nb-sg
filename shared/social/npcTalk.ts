/**
 * NPC 空谈 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Talk {
  text: string
  level: number
}

export const TALKS: Record<string, Talk> = {
  huolang: { text: '光说不做。', level: 8 },
  tiejiang: { text: '锤子举着不动。', level: 7 },
  xuanshangpai: { text: '告示念了不贴。', level: 3 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Talk | null => {
  if (!isNpc(id) || !TALKS[id]) return null
  return { ...TALKS[id] }
}

/** 空谈（副本），未知给 null */
export function talkOf(id: unknown): Talk | null { return find(id) }
/** 文字，未知给空串 */
export function talkLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function talkLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=6） */
export function isTalk(id: unknown): boolean { return talkLevel(id) >= 6 }
/** 全部 NPC id */
export function talkIds(): string[] { return Object.keys(TALKS) }
