/**
 * NPC 同情 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Sympathy {
  text: string
  level: number
}

export const SYMPATHIES: Record<string, Sympathy> = {
  huolang: { text: '看你皱眉也跟着叹气。', level: 5 },
  tiejiang: { text: '不理会，继续敲铁。', level: 1 },
  xuanshangpai: { text: '给你多念两句告示。', level: 6 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Sympathy | null => {
  if (!isNpc(id) || !SYMPATHIES[id]) return null
  return { ...SYMPATHIES[id] }
}

/** 同情（副本），未知给 null */
export function sympathyOf(id: unknown): Sympathy | null { return find(id) }
/** 文字，未知给空串 */
export function sympathyLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function sympathyLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=6） */
export function isSympathetic(id: unknown): boolean { return sympathyLevel(id) >= 6 }
/** 全部 NPC id */
export function sympathyIds(): string[] { return Object.keys(SYMPATHIES) }
