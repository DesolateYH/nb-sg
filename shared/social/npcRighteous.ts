/**
 * NPC 正直 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Righteous {
  text: string
  level: number
}

export const RIGHTEOUSES: Record<string, Righteous> = {
  huolang: { text: '不义之财分文不取。', level: 9 },
  tiejiang: { text: '劣料绝不打。', level: 8 },
  xuanshangpai: { text: '告示上的假话不念。', level: 6 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Righteous | null => {
  if (!isNpc(id) || !RIGHTEOUSES[id]) return null
  return { ...RIGHTEOUSES[id] }
}

/** 正直（副本），未知给 null */
export function righteousOf(id: unknown): Righteous | null { return find(id) }
/** 文字，未知给空串 */
export function righteousLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function righteousLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=7） */
export function isRighteous(id: unknown): boolean { return righteousLevel(id) >= 7 }
/** 全部 NPC id */
export function righteousIds(): string[] { return Object.keys(RIGHTEOUSES) }
