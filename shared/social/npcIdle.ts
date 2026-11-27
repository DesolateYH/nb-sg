/**
 * NPC 懒怠 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Idle {
  text: string
  level: number
}

export const IDLES: Record<string, Idle> = {
  huolang: { text: '日头高了才起。', level: 8 },
  tiejiang: { text: '炉子三天不生。', level: 7 },
  xuanshangpai: { text: '告示一周不换。', level: 3 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Idle | null => {
  if (!isNpc(id) || !IDLES[id]) return null
  return { ...IDLES[id] }
}

/** 懒怠（副本），未知给 null */
export function idleOf(id: unknown): Idle | null { return find(id) }
/** 文字，未知给空串 */
export function idleLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function idleLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=6） */
export function isIdle(id: unknown): boolean { return idleLevel(id) >= 6 }
/** 全部 NPC id */
export function idleIds(): string[] { return Object.keys(IDLES) }
