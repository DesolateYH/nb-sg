/**
 * NPC 诙谐 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Jocular {
  text: string
  level: number
}

export const JOCULARS: Record<string, Jocular> = {
  huolang: { text: '一句话把人逗笑。', level: 9 },
  tiejiang: { text: '锤柄刻鬼脸。', level: 6 },
  xuanshangpai: { text: '告示边角画鸟。', level: 8 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Jocular | null => {
  if (!isNpc(id) || !JOCULARS[id]) return null
  return { ...JOCULARS[id] }
}

/** 诙谐（副本），未知给 null */
export function jocularOf(id: unknown): Jocular | null { return find(id) }
/** 文字，未知给空串 */
export function jocularLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function jocularLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=7） */
export function isJocular(id: unknown): boolean { return jocularLevel(id) >= 7 }
/** 全部 NPC id */
export function jocularIds(): string[] { return Object.keys(JOCULARS) }
