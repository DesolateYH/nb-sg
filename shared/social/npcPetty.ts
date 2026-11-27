/**
 * NPC 小气 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Petty {
  text: string
  level: number
}

export const PETTIES: Record<string, Petty> = {
  huolang: { text: '一文钱也争半天。', level: 8 },
  tiejiang: { text: '料被说差就记仇。', level: 9 },
  xuanshangpai: { text: '告示被人碰了就发火。', level: 3 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Petty | null => {
  if (!isNpc(id) || !PETTIES[id]) return null
  return { ...PETTIES[id] }
}

/** 小气（副本），未知给 null */
export function pettyOf(id: unknown): Petty | null { return find(id) }
/** 文字，未知给空串 */
export function pettyLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function pettyLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=6） */
export function isPetty(id: unknown): boolean { return pettyLevel(id) >= 6 }
/** 全部 NPC id */
export function pettyIds(): string[] { return Object.keys(PETTIES) }
