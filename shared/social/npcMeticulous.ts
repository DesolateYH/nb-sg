/**
 * NPC 一丝不苟 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Meticulous {
  text: string
  level: number
}

export const METICULOUSSES: Record<string, Meticulous> = {
  huolang: { text: '每样货都点三遍。', level: 8 },
  tiejiang: { text: '每块料都敲三下。', level: 7 },
  xuanshangpai: { text: '告示每字都核对。', level: 5 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Meticulous | null => {
  if (!isNpc(id) || !METICULOUSSES[id]) return null
  return { ...METICULOUSSES[id] }
}

/** 一丝不苟（副本），未知给 null */
export function meticulousOf(id: unknown): Meticulous | null { return find(id) }
/** 文字，未知给空串 */
export function meticulousLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function meticulousLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=6） */
export function isMeticulous(id: unknown): boolean { return meticulousLevel(id) >= 6 }
/** 全部 NPC id */
export function meticulousIds(): string[] { return Object.keys(METICULOUSSES) }
