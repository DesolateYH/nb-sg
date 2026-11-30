/**
 * NPC 睿智风 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface R8d2002 {
  text: string
  level: number
}

export const R8D2002: Record<string, R8d2002> = {
  huolang: { text: '他向来睿智', level: 0 },
  tiejiang: { text: '说到睿智他最有话说', level: 8 },
  xuanshangpai: { text: '对睿智他一向看得淡', level: 2 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): R8d2002 | null => {
  if (!isNpc(id) || !R8D2002[id]) return null
  return { ...R8D2002[id] }
}

/** 睿智风（副本），未知给 null */
export function r8d2002Of(id: unknown): R8d2002 | null { return find(id) }
/** 文字，未知给空串 */
export function r8d2002Line(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function r8d2002Level(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=2） */
export function isR8D2002(id: unknown): boolean { return r8d2002Level(id) >= 2 }
/** 全部 NPC id */
export function r8d2002Ids(): string[] { return Object.keys(R8D2002) }
