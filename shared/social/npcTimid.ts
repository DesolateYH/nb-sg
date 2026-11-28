/**
 * NPC 胆小 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Timid {
  text: string
  level: number
}

export const TIMIDS: Record<string, Timid> = {
  huolang: { text: '天黑就不出门。', level: 8 },
  tiejiang: { text: '夜路要人陪。', level: 9 },
  xuanshangpai: { text: '碑林白天才敢去。', level: 3 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Timid | null => {
  if (!isNpc(id) || !TIMIDS[id]) return null
  return { ...TIMIDS[id] }
}

/** 胆小（副本），未知给 null */
export function timidOf(id: unknown): Timid | null { return find(id) }
/** 文字，未知给空串 */
export function timidLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function timidLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=6） */
export function isTimid(id: unknown): boolean { return timidLevel(id) >= 6 }
/** 全部 NPC id */
export function timidIds(): string[] { return Object.keys(TIMIDS) }
