/**
 * NPC 踏实品 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface R8d1726 {
  text: string
  level: number
}

export const R8D1726: Record<string, R8d1726> = {
  huolang: { text: '他向来踏实', level: 8 },
  tiejiang: { text: '说到踏实他最有话说', level: 0 },
  xuanshangpai: { text: '对踏实他一向看得淡', level: 6 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): R8d1726 | null => {
  if (!isNpc(id) || !R8D1726[id]) return null
  return { ...R8D1726[id] }
}

/** 踏实品（副本），未知给 null */
export function r8d1726Of(id: unknown): R8d1726 | null { return find(id) }
/** 文字，未知给空串 */
export function r8d1726Line(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function r8d1726Level(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=1） */
export function isR8D1726(id: unknown): boolean { return r8d1726Level(id) >= 1 }
/** 全部 NPC id */
export function r8d1726Ids(): string[] { return Object.keys(R8D1726) }
