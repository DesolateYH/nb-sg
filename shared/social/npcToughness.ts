/**
 * NPC 皮实 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Toughness {
  text: string
  level: number
}

export const TOUGHNESSS: Record<string, Toughness> = {
  huolang: { text: '风里雨里照常出摊。', level: 8 },
  tiejiang: { text: '炉子烫手也无所谓。', level: 9 },
  xuanshangpai: { text: '告示被雨淋了接着念。', level: 5 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Toughness | null => {
  if (!isNpc(id) || !TOUGHNESSS[id]) return null
  return { ...TOUGHNESSS[id] }
}

/** 皮实（副本），未知给 null */
export function toughnessOf(id: unknown): Toughness | null { return find(id) }
/** 文字，未知给空串 */
export function toughnessLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function toughnessLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=6） */
export function isTough(id: unknown): boolean { return toughnessLevel(id) >= 6 }
/** 全部 NPC id */
export function toughnessIds(): string[] { return Object.keys(TOUGHNESSS) }
