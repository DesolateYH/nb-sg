/**
 * NPC 憨厚 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Simple {
  text: string
  level: number
}

export const SIMPLES: Record<string, Simple> = {
  huolang: { text: '人说什么就信什么。', level: 8 },
  tiejiang: { text: '料拿来就打不问。', level: 5 },
  xuanshangpai: { text: '告示念完就照做。', level: 7 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Simple | null => {
  if (!isNpc(id) || !SIMPLES[id]) return null
  return { ...SIMPLES[id] }
}

/** 憨厚（副本），未知给 null */
export function simpleOf(id: unknown): Simple | null { return find(id) }
/** 文字，未知给空串 */
export function simpleLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function simpleLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=6） */
export function isSimpleType(id: unknown): boolean { return simpleLevel(id) >= 6 }
/** 全部 NPC id */
export function simpleIds(): string[] { return Object.keys(SIMPLES) }
