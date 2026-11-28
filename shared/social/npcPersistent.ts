/**
 * NPC 执着 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Persistent {
  text: string
  level: number
}

export const PERSISTENTS: Record<string, Persistent> = {
  huolang: { text: '一条货路走到底。', level: 9 },
  tiejiang: { text: '一块料打废也不换。', level: 8 },
  xuanshangpai: { text: '碑抄十年不停。', level: 6 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Persistent | null => {
  if (!isNpc(id) || !PERSISTENTS[id]) return null
  return { ...PERSISTENTS[id] }
}

/** 执着（副本），未知给 null */
export function persistentOf(id: unknown): Persistent | null { return find(id) }
/** 文字，未知给空串 */
export function persistentLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function persistentLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=7） */
export function isPersistent(id: unknown): boolean { return persistentLevel(id) >= 7 }
/** 全部 NPC id */
export function persistentIds(): string[] { return Object.keys(PERSISTENTS) }
