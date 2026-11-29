/**
 * NPC 负责韵 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface R8d0691 {
  text: string
  level: number
}

export const R8D0691: Record<string, R8d0691> = {
  huolang: { text: '他向来负责', level: 3 },
  tiejiang: { text: '说到负责他最有话说', level: 5 },
  xuanshangpai: { text: '对负责他一向看得淡', level: 1 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): R8d0691 | null => {
  if (!isNpc(id) || !R8D0691[id]) return null
  return { ...R8D0691[id] }
}

/** 负责韵（副本），未知给 null */
export function r8d0691Of(id: unknown): R8d0691 | null { return find(id) }
/** 文字，未知给空串 */
export function r8d0691Line(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function r8d0691Level(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=1） */
export function isR8D0691(id: unknown): boolean { return r8d0691Level(id) >= 1 }
/** 全部 NPC id */
export function r8d0691Ids(): string[] { return Object.keys(R8D0691) }
