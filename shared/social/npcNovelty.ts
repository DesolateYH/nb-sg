/**
 * NPC 喜新 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Novelty {
  text: string
  level: number
}

export const NOVELTIES: Record<string, Novelty> = {
  huolang: { text: '新货一到就先摆出来。', level: 8 },
  tiejiang: { text: '新矿样敲了又敲。', level: 5 },
  xuanshangpai: { text: '新告示念两遍。', level: 7 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Novelty | null => {
  if (!isNpc(id) || !NOVELTIES[id]) return null
  return { ...NOVELTIES[id] }
}

/** 喜新（副本），未知给 null */
export function noveltyOf(id: unknown): Novelty | null { return find(id) }
/** 文字，未知给空串 */
export function noveltyLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function noveltyLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=6） */
export function isNoveltySeeking(id: unknown): boolean { return noveltyLevel(id) >= 6 }
/** 全部 NPC id */
export function noveltyIds(): string[] { return Object.keys(NOVELTIES) }
