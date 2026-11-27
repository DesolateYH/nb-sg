/**
 * NPC 慌张 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Panicky {
  text: string
  level: number
}

export const PANICKIES: Record<string, Panicky> = {
  huolang: { text: '一点动静就跳起来。', level: 8 },
  tiejiang: { text: '炉温高就乱敲。', level: 7 },
  xuanshangpai: { text: '告示少一张就到处找。', level: 3 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Panicky | null => {
  if (!isNpc(id) || !PANICKIES[id]) return null
  return { ...PANICKIES[id] }
}

/** 慌张（副本），未知给 null */
export function panickyOf(id: unknown): Panicky | null { return find(id) }
/** 文字，未知给空串 */
export function panickyLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function panickyLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=6） */
export function isPanicky(id: unknown): boolean { return panickyLevel(id) >= 6 }
/** 全部 NPC id */
export function panickyIds(): string[] { return Object.keys(PANICKIES) }
