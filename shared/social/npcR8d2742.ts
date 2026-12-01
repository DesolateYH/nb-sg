/**
 * NPC 虚心朗 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface R8d2742 {
  text: string
  level: number
}

export const R8D2742: Record<string, R8d2742> = {
  huolang: { text: '他向来虚心', level: 0 },
  tiejiang: { text: '说到虚心他最有话说', level: 8 },
  xuanshangpai: { text: '对虚心他一向看得淡', level: 2 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): R8d2742 | null => {
  if (!isNpc(id) || !R8D2742[id]) return null
  return { ...R8D2742[id] }
}

/** 虚心朗（副本），未知给 null */
export function r8d2742Of(id: unknown): R8d2742 | null { return find(id) }
/** 文字，未知给空串 */
export function r8d2742Line(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function r8d2742Level(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=2） */
export function isR8D2742(id: unknown): boolean { return r8d2742Level(id) >= 2 }
/** 全部 NPC id */
export function r8d2742Ids(): string[] { return Object.keys(R8D2742) }
