/**
 * NPC 记仇 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Vengefulness {
  text: string
  level: number
}

export const VENGEFULNESSES: Record<string, Vengefulness> = {
  huolang: { text: '赊账的事记了十年。', level: 9 },
  tiejiang: { text: '旧道的账还在算。', level: 8 },
  xuanshangpai: { text: '告示被改过一直念叨。', level: 5 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Vengefulness | null => {
  if (!isNpc(id) || !VENGEFULNESSES[id]) return null
  return { ...VENGEFULNESSES[id] }
}

/** 记仇（副本），未知给 null */
export function vengefulnessOf(id: unknown): Vengefulness | null { return find(id) }
/** 文字，未知给空串 */
export function vengefulnessLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function vengefulnessLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=7） */
export function isVengefulType(id: unknown): boolean { return vengefulnessLevel(id) >= 7 }
/** 全部 NPC id */
export function vengefulnessIds(): string[] { return Object.keys(VENGEFULNESSES) }
