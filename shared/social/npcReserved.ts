/**
 * NPC 内敛 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Reserved {
  text: string
  level: number
}

export const RESERVEDS: Record<string, Reserved> = {
  huolang: { text: '话到嘴边又咽回去。', level: 8 },
  tiejiang: { text: '只敲铁不说话。', level: 9 },
  xuanshangpai: { text: '告示念完就走。', level: 3 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Reserved | null => {
  if (!isNpc(id) || !RESERVEDS[id]) return null
  return { ...RESERVEDS[id] }
}

/** 内敛（副本），未知给 null */
export function reservedOf(id: unknown): Reserved | null { return find(id) }
/** 文字，未知给空串 */
export function reservedLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function reservedLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=6） */
export function isReservedType(id: unknown): boolean { return reservedLevel(id) >= 6 }
/** 全部 NPC id */
export function reservedIds(): string[] { return Object.keys(RESERVEDS) }
