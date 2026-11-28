/**
 * NPC 坚定不移 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Steadfast {
  text: string
  level: number
}

export const STEADFASTS: Record<string, Steadfast> = {
  huolang: { text: '认准的事不回头。', level: 9 },
  tiejiang: { text: '炉子守到底。', level: 8 },
  xuanshangpai: { text: '告示接了就办完。', level: 6 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Steadfast | null => {
  if (!isNpc(id) || !STEADFASTS[id]) return null
  return { ...STEADFASTS[id] }
}

/** 坚定不移（副本），未知给 null */
export function steadfastOf(id: unknown): Steadfast | null { return find(id) }
/** 文字，未知给空串 */
export function steadfastLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function steadfastLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=7） */
export function isSteadfast(id: unknown): boolean { return steadfastLevel(id) >= 7 }
/** 全部 NPC id */
export function steadfastIds(): string[] { return Object.keys(STEADFASTS) }
