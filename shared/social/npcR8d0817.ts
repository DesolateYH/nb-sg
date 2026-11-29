/**
 * NPC 执着胆 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface R8d0817 {
  text: string
  level: number
}

export const R8D0817: Record<string, R8d0817> = {
  huolang: { text: '他向来执着', level: 5 },
  tiejiang: { text: '说到执着他最有话说', level: 3 },
  xuanshangpai: { text: '对执着他一向看得淡', level: 7 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): R8d0817 | null => {
  if (!isNpc(id) || !R8D0817[id]) return null
  return { ...R8D0817[id] }
}

/** 执着胆（副本），未知给 null */
export function r8d0817Of(id: unknown): R8d0817 | null { return find(id) }
/** 文字，未知给空串 */
export function r8d0817Line(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function r8d0817Level(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=2） */
export function isR8D0817(id: unknown): boolean { return r8d0817Level(id) >= 2 }
/** 全部 NPC id */
export function r8d0817Ids(): string[] { return Object.keys(R8D0817) }
