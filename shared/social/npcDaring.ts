/**
 * NPC 大胆 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Daring {
  text: string
  level: number
}

export const DARINGS: Record<string, Daring> = {
  huolang: { text: '敢赌一把。', level: 9 },
  tiejiang: { text: '敢用没试过的料。', level: 7 },
  xuanshangpai: { text: '敢接没人敢接的告示。', level: 6 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Daring | null => {
  if (!isNpc(id) || !DARINGS[id]) return null
  return { ...DARINGS[id] }
}

/** 大胆（副本），未知给 null */
export function daringOf(id: unknown): Daring | null { return find(id) }
/** 文字，未知给空串 */
export function daringLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function daringLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=7） */
export function isDaring(id: unknown): boolean { return daringLevel(id) >= 7 }
/** 全部 NPC id */
export function daringIds(): string[] { return Object.keys(DARINGS) }
