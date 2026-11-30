/**
 * NPC 世故念 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface R8d1350 {
  text: string
  level: number
}

export const R8D1350: Record<string, R8d1350> = {
  huolang: { text: '他向来世故', level: 6 },
  tiejiang: { text: '说到世故他最有话说', level: 2 },
  xuanshangpai: { text: '对世故他一向看得淡', level: 0 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): R8d1350 | null => {
  if (!isNpc(id) || !R8D1350[id]) return null
  return { ...R8D1350[id] }
}

/** 世故念（副本），未知给 null */
export function r8d1350Of(id: unknown): R8d1350 | null { return find(id) }
/** 文字，未知给空串 */
export function r8d1350Line(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function r8d1350Level(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=5） */
export function isR8D1350(id: unknown): boolean { return r8d1350Level(id) >= 5 }
/** 全部 NPC id */
export function r8d1350Ids(): string[] { return Object.keys(R8D1350) }
