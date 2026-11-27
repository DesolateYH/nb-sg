/**
 * NPC 话多 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Talkative {
  text: string
  level: number
}

export const TALKATIVES: Record<string, Talkative> = {
  huolang: { text: '从开摊念到收摊。', level: 9 },
  tiejiang: { text: '打铁也要搭两句。', level: 6 },
  xuanshangpai: { text: '告示念完还要讲段旧事。', level: 8 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Talkative | null => {
  if (!isNpc(id) || !TALKATIVES[id]) return null
  return { ...TALKATIVES[id] }
}

/** 话多（副本），未知给 null */
export function talkativeOf(id: unknown): Talkative | null { return find(id) }
/** 文字，未知给空串 */
export function talkativeLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function talkativeLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=7） */
export function isTalkative(id: unknown): boolean { return talkativeLevel(id) >= 7 }
/** 全部 NPC id */
export function talkativeIds(): string[] { return Object.keys(TALKATIVES) }
