/**
 * NPC 亲切锐 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface R8d2540 {
  text: string
  level: number
}

export const R8D2540: Record<string, R8d2540> = {
  huolang: { text: '他向来亲切', level: 6 },
  tiejiang: { text: '说到亲切他最有话说', level: 2 },
  xuanshangpai: { text: '对亲切他一向看得淡', level: 0 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): R8d2540 | null => {
  if (!isNpc(id) || !R8D2540[id]) return null
  return { ...R8D2540[id] }
}

/** 亲切锐（副本），未知给 null */
export function r8d2540Of(id: unknown): R8d2540 | null { return find(id) }
/** 文字，未知给空串 */
export function r8d2540Line(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function r8d2540Level(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=5） */
export function isR8D2540(id: unknown): boolean { return r8d2540Level(id) >= 5 }
/** 全部 NPC id */
export function r8d2540Ids(): string[] { return Object.keys(R8D2540) }
