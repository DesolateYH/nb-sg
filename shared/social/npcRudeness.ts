/**
 * NPC 粗鲁 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Rudeness {
  text: string
  level: number
}

export const RUDENESSES: Record<string, Rudeness> = {
  huolang: { text: '话没听完就摆手。', level: 8 },
  tiejiang: { text: '锤子边说边敲。', level: 9 },
  xuanshangpai: { text: '告示没念完就打断。', level: 3 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Rudeness | null => {
  if (!isNpc(id) || !RUDENESSES[id]) return null
  return { ...RUDENESSES[id] }
}

/** 粗鲁（副本），未知给 null */
export function rudenessOf(id: unknown): Rudeness | null { return find(id) }
/** 文字，未知给空串 */
export function rudenessLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function rudenessLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=7） */
export function isRude(id: unknown): boolean { return rudenessLevel(id) >= 7 }
/** 全部 NPC id */
export function rudenessIds(): string[] { return Object.keys(RUDENESSES) }
