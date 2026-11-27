/**
 * NPC 玩忽职守 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Remiss {
  text: string
  level: number
}

export const REMISSES: Record<string, Remiss> = {
  huolang: { text: '该开摊不开。', level: 8 },
  tiejiang: { text: '炉子忘了封。', level: 7 },
  xuanshangpai: { text: '告示过期不管。', level: 3 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Remiss | null => {
  if (!isNpc(id) || !REMISSES[id]) return null
  return { ...REMISSES[id] }
}

/** 玩忽职守（副本），未知给 null */
export function remissOf(id: unknown): Remiss | null { return find(id) }
/** 文字，未知给空串 */
export function remissLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function remissLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=6） */
export function isRemiss(id: unknown): boolean { return remissLevel(id) >= 6 }
/** 全部 NPC id */
export function remissIds(): string[] { return Object.keys(REMISSES) }
