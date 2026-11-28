/**
 * NPC 整洁 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Cleanliness {
  text: string
  level: number
}

export const CLEANLINESSES: Record<string, Cleanliness> = {
  huolang: { text: '摊面擦得能照人。', level: 9 },
  tiejiang: { text: '炉边铁屑扫得干净。', level: 8 },
  xuanshangpai: { text: '告示贴得横平竖直。', level: 6 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Cleanliness | null => {
  if (!isNpc(id) || !CLEANLINESSES[id]) return null
  return { ...CLEANLINESSES[id] }
}

/** 整洁（副本），未知给 null */
export function cleanlinessOf(id: unknown): Cleanliness | null { return find(id) }
/** 文字，未知给空串 */
export function cleanlinessLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function cleanlinessLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=7） */
export function isClean(id: unknown): boolean { return cleanlinessLevel(id) >= 7 }
/** 全部 NPC id */
export function cleanlinessIds(): string[] { return Object.keys(CLEANLINESSES) }
