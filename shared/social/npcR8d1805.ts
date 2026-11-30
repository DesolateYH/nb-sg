/**
 * NPC 敏锐格 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface R8d1805 {
  text: string
  level: number
}

export const R8D1805: Record<string, R8d1805> = {
  huolang: { text: '他向来敏锐', level: 1 },
  tiejiang: { text: '说到敏锐他最有话说', level: 7 },
  xuanshangpai: { text: '对敏锐他一向看得淡', level: 5 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): R8d1805 | null => {
  if (!isNpc(id) || !R8D1805[id]) return null
  return { ...R8D1805[id] }
}

/** 敏锐格（副本），未知给 null */
export function r8d1805Of(id: unknown): R8d1805 | null { return find(id) }
/** 文字，未知给空串 */
export function r8d1805Line(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function r8d1805Level(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=5） */
export function isR8D1805(id: unknown): boolean { return r8d1805Level(id) >= 5 }
/** 全部 NPC id */
export function r8d1805Ids(): string[] { return Object.keys(R8D1805) }
