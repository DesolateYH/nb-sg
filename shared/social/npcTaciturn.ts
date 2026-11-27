/**
 * NPC 寡言 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Taciturn {
  text: string
  level: number
}

export const TACITURNS: Record<string, Taciturn> = {
  huolang: { text: '问三句答一句。', level: 7 },
  tiejiang: { text: '炉边只听见锤声。', level: 9 },
  xuanshangpai: { text: '告示念完就闭嘴。', level: 3 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Taciturn | null => {
  if (!isNpc(id) || !TACITURNS[id]) return null
  return { ...TACITURNS[id] }
}

/** 寡言（副本），未知给 null */
export function taciturnOf(id: unknown): Taciturn | null { return find(id) }
/** 文字，未知给空串 */
export function taciturnLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function taciturnLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=6） */
export function isTaciturn(id: unknown): boolean { return taciturnLevel(id) >= 6 }
/** 全部 NPC id */
export function taciturnIds(): string[] { return Object.keys(TACITURNS) }
