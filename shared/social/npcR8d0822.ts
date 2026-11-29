/**
 * NPC 严谨胆 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface R8d0822 {
  text: string
  level: number
}

export const R8D0822: Record<string, R8d0822> = {
  huolang: { text: '他向来严谨', level: 0 },
  tiejiang: { text: '说到严谨他最有话说', level: 8 },
  xuanshangpai: { text: '对严谨他一向看得淡', level: 2 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): R8d0822 | null => {
  if (!isNpc(id) || !R8D0822[id]) return null
  return { ...R8D0822[id] }
}

/** 严谨胆（副本），未知给 null */
export function r8d0822Of(id: unknown): R8d0822 | null { return find(id) }
/** 文字，未知给空串 */
export function r8d0822Line(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function r8d0822Level(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=2） */
export function isR8D0822(id: unknown): boolean { return r8d0822Level(id) >= 2 }
/** 全部 NPC id */
export function r8d0822Ids(): string[] { return Object.keys(R8D0822) }
