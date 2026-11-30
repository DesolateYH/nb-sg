/**
 * NPC 正直识 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface R8d1651 {
  text: string
  level: number
}

export const R8D1651: Record<string, R8d1651> = {
  huolang: { text: '他向来正直', level: 3 },
  tiejiang: { text: '说到正直他最有话说', level: 5 },
  xuanshangpai: { text: '对正直他一向看得淡', level: 1 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): R8d1651 | null => {
  if (!isNpc(id) || !R8D1651[id]) return null
  return { ...R8D1651[id] }
}

/** 正直识（副本），未知给 null */
export function r8d1651Of(id: unknown): R8d1651 | null { return find(id) }
/** 文字，未知给空串 */
export function r8d1651Line(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function r8d1651Level(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=1） */
export function isR8D1651(id: unknown): boolean { return r8d1651Level(id) >= 1 }
/** 全部 NPC id */
export function r8d1651Ids(): string[] { return Object.keys(R8D1651) }
