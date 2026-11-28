/**
 * NPC 好客 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Hospitable {
  text: string
  level: number
}

export const HOSPITABLES: Record<string, Hospitable> = {
  huolang: { text: '路人路过都让座。', level: 9 },
  tiejiang: { text: '炉边总热着茶。', level: 6 },
  xuanshangpai: { text: '告示牌前摆了凳子。', level: 8 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Hospitable | null => {
  if (!isNpc(id) || !HOSPITABLES[id]) return null
  return { ...HOSPITABLES[id] }
}

/** 好客（副本），未知给 null */
export function hospitableOf(id: unknown): Hospitable | null { return find(id) }
/** 文字，未知给空串 */
export function hospitableLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function hospitableLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=7） */
export function isHospitable(id: unknown): boolean { return hospitableLevel(id) >= 7 }
/** 全部 NPC id */
export function hospitableIds(): string[] { return Object.keys(HOSPITABLES) }
