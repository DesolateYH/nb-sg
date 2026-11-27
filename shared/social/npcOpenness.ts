/**
 * NPC 坦率 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Openness {
  text: string
  level: number
}

export const OPENNESSES: Record<string, Openness> = {
  huolang: { text: '心里想什么就说什么。', level: 9 },
  tiejiang: { text: '料有问题当场说。', level: 8 },
  xuanshangpai: { text: '告示写得含糊就直说。', level: 6 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Openness | null => {
  if (!isNpc(id) || !OPENNESSES[id]) return null
  return { ...OPENNESSES[id] }
}

/** 坦率（副本），未知给 null */
export function opennessOf(id: unknown): Openness | null { return find(id) }
/** 文字，未知给空串 */
export function opennessLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function opennessLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=7） */
export function isOpen(id: unknown): boolean { return opennessLevel(id) >= 7 }
/** 全部 NPC id */
export function opennessIds(): string[] { return Object.keys(OPENNESSES) }
