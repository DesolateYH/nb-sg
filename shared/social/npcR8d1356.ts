/**
 * NPC 仁厚念 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface R8d1356 {
  text: string
  level: number
}

export const R8D1356: Record<string, R8d1356> = {
  huolang: { text: '他向来仁厚', level: 8 },
  tiejiang: { text: '说到仁厚他最有话说', level: 0 },
  xuanshangpai: { text: '对仁厚他一向看得淡', level: 6 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): R8d1356 | null => {
  if (!isNpc(id) || !R8D1356[id]) return null
  return { ...R8D1356[id] }
}

/** 仁厚念（副本），未知给 null */
export function r8d1356Of(id: unknown): R8d1356 | null { return find(id) }
/** 文字，未知给空串 */
export function r8d1356Line(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function r8d1356Level(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=1） */
export function isR8D1356(id: unknown): boolean { return r8d1356Level(id) >= 1 }
/** 全部 NPC id */
export function r8d1356Ids(): string[] { return Object.keys(R8D1356) }
