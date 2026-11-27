/**
 * NPC 和煦 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Jovial {
  text: string
  level: number
}

export const JOVIALS: Record<string, Jovial> = {
  huolang: { text: '见谁都乐呵呵。', level: 9 },
  tiejiang: { text: '炉边也哼小调。', level: 6 },
  xuanshangpai: { text: '告示念得眉眼弯弯。', level: 8 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Jovial | null => {
  if (!isNpc(id) || !JOVIALS[id]) return null
  return { ...JOVIALS[id] }
}

/** 和煦（副本），未知给 null */
export function jovialOf(id: unknown): Jovial | null { return find(id) }
/** 文字，未知给空串 */
export function jovialLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function jovialLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=7） */
export function isJovial(id: unknown): boolean { return jovialLevel(id) >= 7 }
/** 全部 NPC id */
export function jovialIds(): string[] { return Object.keys(JOVIALS) }
