/**
 * NPC 随意 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Casual {
  text: string
  level: number
}

export const CASUALS: Record<string, Casual> = {
  huolang: { text: '鞋一蹬就坐摊后。', level: 9 },
  tiejiang: { text: '炉边光着膀子。', level: 8 },
  xuanshangpai: { text: '告示随便一贴。', level: 6 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Casual | null => {
  if (!isNpc(id) || !CASUALS[id]) return null
  return { ...CASUALS[id] }
}

/** 随意（副本），未知给 null */
export function casualOf(id: unknown): Casual | null { return find(id) }
/** 文字，未知给空串 */
export function casualLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function casualLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=7） */
export function isCasual(id: unknown): boolean { return casualLevel(id) >= 7 }
/** 全部 NPC id */
export function casualIds(): string[] { return Object.keys(CASUALS) }
