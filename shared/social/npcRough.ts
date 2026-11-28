/**
 * NPC 粗糙 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Rough {
  text: string
  level: number
}

export const ROUGHS: Record<string, Rough> = {
  huolang: { text: '捆一下就走。', level: 8 },
  tiejiang: { text: '炉温靠手感。', level: 7 },
  xuanshangpai: { text: '告示字写得潦草。', level: 3 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Rough | null => {
  if (!isNpc(id) || !ROUGHS[id]) return null
  return { ...ROUGHS[id] }
}

/** 粗糙（副本），未知给 null */
export function roughOf(id: unknown): Rough | null { return find(id) }
/** 文字，未知给空串 */
export function roughLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function roughLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=6） */
export function isRough(id: unknown): boolean { return roughLevel(id) >= 6 }
/** 全部 NPC id */
export function roughIds(): string[] { return Object.keys(ROUGHS) }
