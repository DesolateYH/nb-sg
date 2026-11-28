/**
 * NPC 合群 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Sociability {
  text: string
  level: number
}

export const SOCIABILITIES: Record<string, Sociability> = {
  huolang: { text: '摊前总围着人。', level: 9 },
  tiejiang: { text: '炉边聚着徒弟。', level: 6 },
  xuanshangpai: { text: '告示牌前人最多。', level: 8 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Sociability | null => {
  if (!isNpc(id) || !SOCIABILITIES[id]) return null
  return { ...SOCIABILITIES[id] }
}

/** 合群（副本），未知给 null */
export function sociabilityOf(id: unknown): Sociability | null { return find(id) }
/** 文字，未知给空串 */
export function sociabilityLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function sociabilityLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=7） */
export function isSociable(id: unknown): boolean { return sociabilityLevel(id) >= 7 }
/** 全部 NPC id */
export function sociabilityIds(): string[] { return Object.keys(SOCIABILITIES) }
