/**
 * NPC 冷漠 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Indifference {
  text: string
  level: number
}

export const INDIFFERENCES: Record<string, Indifference> = {
  huolang: { text: '嗯了一声，继续理货。', level: 2 },
  tiejiang: { text: '看都没看你。', level: 9 },
  xuanshangpai: { text: '把告示翻过去，没抬头。', level: 8 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Indifference | null => {
  if (!isNpc(id) || !INDIFFERENCES[id]) return null
  return { ...INDIFFERENCES[id] }
}

/** 冷漠（副本），未知给 null */
export function indifferenceOf(id: unknown): Indifference | null { return find(id) }
/** 文字，未知给空串 */
export function indifferenceLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function indifferenceLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=7） */
export function isIndifferent(id: unknown): boolean { return indifferenceLevel(id) >= 7 }
/** 全部 NPC id */
export function indifferenceIds(): string[] { return Object.keys(INDIFFERENCES) }
