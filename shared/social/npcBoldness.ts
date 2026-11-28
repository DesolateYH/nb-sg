/**
 * NPC 胆气 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Boldness {
  text: string
  level: number
}

export const BOLDNESSES: Record<string, Boldness> = {
  huolang: { text: '敢跟陌生客套近乎。', level: 6 },
  tiejiang: { text: '敢一个人进乱石岗。', level: 9 },
  xuanshangpai: { text: '敢一个人走夜路去碑林。', level: 4 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Boldness | null => {
  if (!isNpc(id) || !BOLDNESSES[id]) return null
  return { ...BOLDNESSES[id] }
}

/** 胆气（副本），未知给 null */
export function boldnessOf(id: unknown): Boldness | null { return find(id) }
/** 文字，未知给空串 */
export function boldnessLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function boldnessLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=7） */
export function isBold(id: unknown): boolean { return boldnessLevel(id) >= 7 }
/** 全部 NPC id */
export function boldnessIds(): string[] { return Object.keys(BOLDNESSES) }
