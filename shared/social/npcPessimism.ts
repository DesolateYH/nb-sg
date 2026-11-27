/**
 * NPC 悲观 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Pessimism {
  text: string
  level: number
}

export const PESSIMISMS: Record<string, Pessimism> = {
  huolang: { text: '先把最难的日子想过。', level: 8 },
  tiejiang: { text: '先想这块料会废。', level: 9 },
  xuanshangpai: { text: '先想告示没人接。', level: 3 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Pessimism | null => {
  if (!isNpc(id) || !PESSIMISMS[id]) return null
  return { ...PESSIMISMS[id] }
}

/** 悲观（副本），未知给 null */
export function pessimismOf(id: unknown): Pessimism | null { return find(id) }
/** 文字，未知给空串 */
export function pessimismLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function pessimismLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=6） */
export function isPessimistic(id: unknown): boolean { return pessimismLevel(id) >= 6 }
/** 全部 NPC id */
export function pessimismIds(): string[] { return Object.keys(PESSIMISMS) }
