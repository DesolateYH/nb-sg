/**
 * NPC 专心见 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface R8d1596 {
  text: string
  level: number
}

export const R8D1596: Record<string, R8d1596> = {
  huolang: { text: '他向来专心', level: 8 },
  tiejiang: { text: '说到专心他最有话说', level: 0 },
  xuanshangpai: { text: '对专心他一向看得淡', level: 6 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): R8d1596 | null => {
  if (!isNpc(id) || !R8D1596[id]) return null
  return { ...R8D1596[id] }
}

/** 专心见（副本），未知给 null */
export function r8d1596Of(id: unknown): R8d1596 | null { return find(id) }
/** 文字，未知给空串 */
export function r8d1596Line(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function r8d1596Level(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=1） */
export function isR8D1596(id: unknown): boolean { return r8d1596Level(id) >= 1 }
/** 全部 NPC id */
export function r8d1596Ids(): string[] { return Object.keys(R8D1596) }
