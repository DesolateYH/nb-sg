/**
 * NPC 果决 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Resolute {
  text: string
  level: number
}

export const RESOLUTES: Record<string, Resolute> = {
  huolang: { text: '定了就不再改。', level: 9 },
  tiejiang: { text: '料选好就打。', level: 8 },
  xuanshangpai: { text: '告示接了就办。', level: 6 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Resolute | null => {
  if (!isNpc(id) || !RESOLUTES[id]) return null
  return { ...RESOLUTES[id] }
}

/** 果决（副本），未知给 null */
export function resoluteOf(id: unknown): Resolute | null { return find(id) }
/** 文字，未知给空串 */
export function resoluteLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function resoluteLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=7） */
export function isResolute(id: unknown): boolean { return resoluteLevel(id) >= 7 }
/** 全部 NPC id */
export function resoluteIds(): string[] { return Object.keys(RESOLUTES) }
