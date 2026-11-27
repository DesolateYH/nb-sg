/**
 * NPC 不拘小节 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Carefree {
  text: string
  level: number
}

export const CAREFREES: Record<string, Carefree> = {
  huolang: { text: '货箱随便堆。', level: 8 },
  tiejiang: { text: '铁屑踩在脚下。', level: 7 },
  xuanshangpai: { text: '告示歪着也行。', level: 3 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Carefree | null => {
  if (!isNpc(id) || !CAREFREES[id]) return null
  return { ...CAREFREES[id] }
}

/** 不拘小节（副本），未知给 null */
export function carefreeOf(id: unknown): Carefree | null { return find(id) }
/** 文字，未知给空串 */
export function carefreeLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function carefreeLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=6） */
export function isCarefree(id: unknown): boolean { return carefreeLevel(id) >= 6 }
/** 全部 NPC id */
export function carefreeIds(): string[] { return Object.keys(CAREFREES) }
