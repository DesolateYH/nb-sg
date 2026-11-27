/**
 * NPC 铺张 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Extravagant {
  text: string
  level: number
}

export const EXTRAVAGANTS: Record<string, Extravagant> = {
  huolang: { text: '钱出手大方。', level: 8 },
  tiejiang: { text: '料坏了就换新的。', level: 7 },
  xuanshangpai: { text: '告示一写就是一大张。', level: 3 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Extravagant | null => {
  if (!isNpc(id) || !EXTRAVAGANTS[id]) return null
  return { ...EXTRAVAGANTS[id] }
}

/** 铺张（副本），未知给 null */
export function extravagantOf(id: unknown): Extravagant | null { return find(id) }
/** 文字，未知给空串 */
export function extravagantLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function extravagantLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=6） */
export function isExtravagant(id: unknown): boolean { return extravagantLevel(id) >= 6 }
/** 全部 NPC id */
export function extravagantIds(): string[] { return Object.keys(EXTRAVAGANTS) }
