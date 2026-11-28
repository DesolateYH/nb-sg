/**
 * NPC 浮躁 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Superficial {
  text: string
  level: number
}

export const SUPERFICIALS: Record<string, Superficial> = {
  huolang: { text: '货只看外表。', level: 7 },
  tiejiang: { text: '铁只敲一下就算。', level: 8 },
  xuanshangpai: { text: '告示只扫一眼。', level: 3 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Superficial | null => {
  if (!isNpc(id) || !SUPERFICIALS[id]) return null
  return { ...SUPERFICIALS[id] }
}

/** 浮躁（副本），未知给 null */
export function superficialOf(id: unknown): Superficial | null { return find(id) }
/** 文字，未知给空串 */
export function superficialLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function superficialLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=6） */
export function isSuperficial(id: unknown): boolean { return superficialLevel(id) >= 6 }
/** 全部 NPC id */
export function superficialIds(): string[] { return Object.keys(SUPERFICIALS) }
