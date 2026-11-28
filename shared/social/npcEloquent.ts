/**
 * NPC 健谈 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Eloquent {
  text: string
  level: number
}

export const ELOQUENTS: Record<string, Eloquent> = {
  huolang: { text: '一句话能说半宿。', level: 9 },
  tiejiang: { text: '打铁时也要讲两句。', level: 6 },
  xuanshangpai: { text: '告示念完还要添段闲话。', level: 8 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Eloquent | null => {
  if (!isNpc(id) || !ELOQUENTS[id]) return null
  return { ...ELOQUENTS[id] }
}

/** 健谈（副本），未知给 null */
export function eloquentOf(id: unknown): Eloquent | null { return find(id) }
/** 文字，未知给空串 */
export function eloquentLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function eloquentLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=7） */
export function isEloquent(id: unknown): boolean { return eloquentLevel(id) >= 7 }
/** 全部 NPC id */
export function eloquentIds(): string[] { return Object.keys(ELOQUENTS) }
