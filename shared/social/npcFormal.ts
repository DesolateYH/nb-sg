/**
 * NPC 拘谨 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Formal {
  text: string
  level: number
}

export const FORMALS: Record<string, Formal> = {
  huolang: { text: '衣冠整齐才开摊。', level: 8 },
  tiejiang: { text: '炉前也要整袖。', level: 7 },
  xuanshangpai: { text: '告示贴得一丝不苟。', level: 5 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Formal | null => {
  if (!isNpc(id) || !FORMALS[id]) return null
  return { ...FORMALS[id] }
}

/** 拘谨（副本），未知给 null */
export function formalOf(id: unknown): Formal | null { return find(id) }
/** 文字，未知给空串 */
export function formalLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function formalLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=6） */
export function isFormalType(id: unknown): boolean { return formalLevel(id) >= 6 }
/** 全部 NPC id */
export function formalIds(): string[] { return Object.keys(FORMALS) }
