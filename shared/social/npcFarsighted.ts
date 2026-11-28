/**
 * NPC 远见 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Farsighted {
  text: string
  level: number
}

export const FARSIGHTEDS: Record<string, Farsighted> = {
  huolang: { text: '早早备好下一季的货。', level: 9 },
  tiejiang: { text: '炉子添了新料。', level: 8 },
  xuanshangpai: { text: '告示提前抄好副本。', level: 6 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Farsighted | null => {
  if (!isNpc(id) || !FARSIGHTEDS[id]) return null
  return { ...FARSIGHTEDS[id] }
}

/** 远见（副本），未知给 null */
export function farsightedOf(id: unknown): Farsighted | null { return find(id) }
/** 文字，未知给空串 */
export function farsightedLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function farsightedLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=7） */
export function isFarsighted(id: unknown): boolean { return farsightedLevel(id) >= 7 }
/** 全部 NPC id */
export function farsightedIds(): string[] { return Object.keys(FARSIGHTEDS) }
