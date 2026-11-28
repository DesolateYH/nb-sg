/**
 * NPC 傲慢 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Arrogant {
  text: string
  level: number
}

export const ARROGANTS: Record<string, Arrogant> = {
  huolang: { text: '谁都看不起。', level: 8 },
  tiejiang: { text: '料一敲就说完美。', level: 9 },
  xuanshangpai: { text: '告示念完说没人比得上。', level: 3 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Arrogant | null => {
  if (!isNpc(id) || !ARROGANTS[id]) return null
  return { ...ARROGANTS[id] }
}

/** 傲慢（副本），未知给 null */
export function arrogantOf(id: unknown): Arrogant | null { return find(id) }
/** 文字，未知给空串 */
export function arrogantLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function arrogantLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=6） */
export function isArrogant(id: unknown): boolean { return arrogantLevel(id) >= 6 }
/** 全部 NPC id */
export function arrogantIds(): string[] { return Object.keys(ARROGANTS) }
