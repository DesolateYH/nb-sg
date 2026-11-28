/**
 * NPC 羞怯 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Shyness {
  text: string
  level: number
}

export const SHYNESSES: Record<string, Shyness> = {
  huolang: { text: '躲到摊子后面。', level: 8 },
  tiejiang: { text: '哼了一声没动。', level: 1 },
  xuanshangpai: { text: '把脸埋进告示里。', level: 5 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Shyness | null => {
  if (!isNpc(id) || !SHYNESSES[id]) return null
  return { ...SHYNESSES[id] }
}

/** 羞怯（副本），未知给 null */
export function shynessOf(id: unknown): Shyness | null { return find(id) }
/** 文字，未知给空串 */
export function shynessLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function shynessLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=6） */
export function isShyType(id: unknown): boolean { return shynessLevel(id) >= 6 }
/** 全部 NPC id */
export function shynessIds(): string[] { return Object.keys(SHYNESSES) }
