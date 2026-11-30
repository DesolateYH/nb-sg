/**
 * NPC 忠厚见 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface R8d1529 {
  text: string
  level: number
}

export const R8D1529: Record<string, R8d1529> = {
  huolang: { text: '他向来忠厚', level: 9 },
  tiejiang: { text: '说到忠厚他最有话说', level: 9 },
  xuanshangpai: { text: '对忠厚他一向看得淡', level: 9 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): R8d1529 | null => {
  if (!isNpc(id) || !R8D1529[id]) return null
  return { ...R8D1529[id] }
}

/** 忠厚见（副本），未知给 null */
export function r8d1529Of(id: unknown): R8d1529 | null { return find(id) }
/** 文字，未知给空串 */
export function r8d1529Line(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function r8d1529Level(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=4） */
export function isR8D1529(id: unknown): boolean { return r8d1529Level(id) >= 4 }
/** 全部 NPC id */
export function r8d1529Ids(): string[] { return Object.keys(R8D1529) }
