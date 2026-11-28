/**
 * NPC 幽默 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Humor {
  text: string
  level: number
}

export const HUMORS: Record<string, Humor> = {
  huolang: { text: '拿算错账开自己的玩笑。', level: 8 },
  tiejiang: { text: '锤柄上刻了个鬼脸。', level: 4 },
  xuanshangpai: { text: '告示边上画了只鸟。', level: 6 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Humor | null => {
  if (!isNpc(id) || !HUMORS[id]) return null
  return { ...HUMORS[id] }
}

/** 幽默（副本），未知给 null */
export function humorOf(id: unknown): Humor | null { return find(id) }
/** 文字，未知给空串 */
export function humorLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function humorLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=6） */
export function isHumorous(id: unknown): boolean { return humorLevel(id) >= 6 }
/** 全部 NPC id */
export function humorIds(): string[] { return Object.keys(HUMORS) }
