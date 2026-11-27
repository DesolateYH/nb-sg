/**
 * NPC 怨恨 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Resentment {
  text: string
  level: number
}

export const RESENTMENTS: Record<string, Resentment> = {
  huolang: { text: '赊账那事还记着。', level: 8 },
  tiejiang: { text: '旧道的账没算完。', level: 9 },
  xuanshangpai: { text: '告示被人撕过。', level: 4 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Resentment | null => {
  if (!isNpc(id) || !RESENTMENTS[id]) return null
  return { ...RESENTMENTS[id] }
}

/** 怨恨（副本），未知给 null */
export function resentmentOf(id: unknown): Resentment | null { return find(id) }
/** 文字，未知给空串 */
export function resentmentLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function resentmentLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=7） */
export function isResentful(id: unknown): boolean { return resentmentLevel(id) >= 7 }
/** 全部 NPC id */
export function resentmentIds(): string[] { return Object.keys(RESENTMENTS) }
