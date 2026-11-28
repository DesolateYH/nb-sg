/**
 * NPC 反复无常 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Fickle {
  text: string
  level: number
}

export const FICKLES: Record<string, Fickle> = {
  huolang: { text: '今天这个价明天那个价。', level: 8 },
  tiejiang: { text: '这块料打两下就换。', level: 7 },
  xuanshangpai: { text: '告示贴了又撕。', level: 3 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Fickle | null => {
  if (!isNpc(id) || !FICKLES[id]) return null
  return { ...FICKLES[id] }
}

/** 反复无常（副本），未知给 null */
export function fickleOf(id: unknown): Fickle | null { return find(id) }
/** 文字，未知给空串 */
export function fickleLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function fickleLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=6） */
export function isFickle(id: unknown): boolean { return fickleLevel(id) >= 6 }
/** 全部 NPC id */
export function fickleIds(): string[] { return Object.keys(FICKLES) }
