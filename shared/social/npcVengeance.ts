/**
 * NPC 复仇心 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Vengeance {
  text: string
  level: number
}

export const VENGEANCES: Record<string, Vengeance> = {
  huolang: { text: '赊账那事还记着。', level: 8 },
  tiejiang: { text: '旧道那笔账没算完。', level: 9 },
  xuanshangpai: { text: '有人撕过他的告示。', level: 4 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Vengeance | null => {
  if (!isNpc(id) || !VENGEANCES[id]) return null
  return { ...VENGEANCES[id] }
}

/** 复仇心（副本），未知给 null */
export function vengeanceOf(id: unknown): Vengeance | null { return find(id) }
/** 文字，未知给空串 */
export function vengeanceLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function vengeanceLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=7） */
export function isVengeful(id: unknown): boolean { return vengeanceLevel(id) >= 7 }
/** 全部 NPC id */
export function vengeanceIds(): string[] { return Object.keys(VENGEANCES) }
