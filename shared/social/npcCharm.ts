/**
 * NPC 魅力 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Charm {
  text: string
  level: number
}

export const CHARMS: Record<string, Charm> = {
  huolang: { text: '一来就把摊前的人哄笑了。', level: 9 },
  tiejiang: { text: '锤子耍得好看。', level: 7 },
  xuanshangpai: { text: '告示念得抑扬顿挫。', level: 6 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Charm | null => {
  if (!isNpc(id) || !CHARMS[id]) return null
  return { ...CHARMS[id] }
}

/** 魅力（副本），未知给 null */
export function charmOf(id: unknown): Charm | null { return find(id) }
/** 文字，未知给空串 */
export function charmLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function charmLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=7） */
export function isCharming(id: unknown): boolean { return charmLevel(id) >= 7 }
/** 全部 NPC id */
export function charmIds(): string[] { return Object.keys(CHARMS) }
