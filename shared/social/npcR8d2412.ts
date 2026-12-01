/**
 * NPC 镇定魄 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface R8d2412 {
  text: string
  level: number
}

export const R8D2412: Record<string, R8d2412> = {
  huolang: { text: '他向来镇定', level: 0 },
  tiejiang: { text: '说到镇定他最有话说', level: 8 },
  xuanshangpai: { text: '对镇定他一向看得淡', level: 2 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): R8d2412 | null => {
  if (!isNpc(id) || !R8D2412[id]) return null
  return { ...R8D2412[id] }
}

/** 镇定魄（副本），未知给 null */
export function r8d2412Of(id: unknown): R8d2412 | null { return find(id) }
/** 文字，未知给空串 */
export function r8d2412Line(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function r8d2412Level(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=2） */
export function isR8D2412(id: unknown): boolean { return r8d2412Level(id) >= 2 }
/** 全部 NPC id */
export function r8d2412Ids(): string[] { return Object.keys(R8D2412) }
