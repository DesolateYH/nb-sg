/**
 * NPC 漠不关心 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Apathetic {
  text: string
  level: number
}

export const APATHETICS: Record<string, Apathetic> = {
  huolang: { text: '什么都懒得问。', level: 8 },
  tiejiang: { text: '炉子灭了也不看。', level: 9 },
  xuanshangpai: { text: '告示贴了也不读。', level: 3 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Apathetic | null => {
  if (!isNpc(id) || !APATHETICS[id]) return null
  return { ...APATHETICS[id] }
}

/** 漠不关心（副本），未知给 null */
export function apatheticOf(id: unknown): Apathetic | null { return find(id) }
/** 文字，未知给空串 */
export function apatheticLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function apatheticLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=6） */
export function isApathetic(id: unknown): boolean { return apatheticLevel(id) >= 6 }
/** 全部 NPC id */
export function apatheticIds(): string[] { return Object.keys(APATHETICS) }
