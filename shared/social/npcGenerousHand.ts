/**
 * NPC 慷慨 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface GenerousHand {
  text: string
  level: number
}

export const GENEROUSHANDS: Record<string, GenerousHand> = {
  huolang: { text: '好货先让给人。', level: 9 },
  tiejiang: { text: '好料先给学徒。', level: 6 },
  xuanshangpai: { text: '告示上的活主动帮。', level: 8 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): GenerousHand | null => {
  if (!isNpc(id) || !GENEROUSHANDS[id]) return null
  return { ...GENEROUSHANDS[id] }
}

/** 慷慨（副本），未知给 null */
export function generousHandOf(id: unknown): GenerousHand | null { return find(id) }
/** 文字，未知给空串 */
export function generousHandLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function generousHandLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=7） */
export function isGenerousHand(id: unknown): boolean { return generousHandLevel(id) >= 7 }
/** 全部 NPC id */
export function generousHandIds(): string[] { return Object.keys(GENEROUSHANDS) }
