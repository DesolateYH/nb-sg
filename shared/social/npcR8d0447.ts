/**
 * NPC 精明气 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface R8d0447 {
  text: string
  level: number
}

export const R8D0447: Record<string, R8d0447> = {
  huolang: { text: '他向来精明', level: 5 },
  tiejiang: { text: '说到精明他最有话说', level: 3 },
  xuanshangpai: { text: '对精明他一向看得淡', level: 7 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): R8d0447 | null => {
  if (!isNpc(id) || !R8D0447[id]) return null
  return { ...R8D0447[id] }
}

/** 精明气（副本），未知给 null */
export function r8d0447Of(id: unknown): R8d0447 | null { return find(id) }
/** 文字，未知给空串 */
export function r8d0447Line(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function r8d0447Level(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=2） */
export function isR8D0447(id: unknown): boolean { return r8d0447Level(id) >= 2 }
/** 全部 NPC id */
export function r8d0447Ids(): string[] { return Object.keys(R8D0447) }
