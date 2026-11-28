/**
 * NPC 三心二意 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface FickleMind {
  text: string
  level: number
}

export const FICKLEMINDS: Record<string, FickleMind> = {
  huolang: { text: '朝令夕改。', level: 8 },
  tiejiang: { text: '锤子打两下就换。', level: 7 },
  xuanshangpai: { text: '告示接了又反悔。', level: 3 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): FickleMind | null => {
  if (!isNpc(id) || !FICKLEMINDS[id]) return null
  return { ...FICKLEMINDS[id] }
}

/** 三心二意（副本），未知给 null */
export function fickleMindOf(id: unknown): FickleMind | null { return find(id) }
/** 文字，未知给空串 */
export function fickleMindLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function fickleMindLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=6） */
export function isFickleMind(id: unknown): boolean { return fickleMindLevel(id) >= 6 }
/** 全部 NPC id */
export function fickleMindIds(): string[] { return Object.keys(FICKLEMINDS) }
