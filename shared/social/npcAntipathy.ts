/**
 * NPC 反感 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Antipathy {
  text: string
  level: number
}

export const ANTIPATHIES: Record<string, Antipathy> = {
  huolang: { text: '听见你说话就走开。', level: 8 },
  tiejiang: { text: '锤子敲得更响。', level: 9 },
  xuanshangpai: { text: '告示往你那边推远些。', level: 3 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Antipathy | null => {
  if (!isNpc(id) || !ANTIPATHIES[id]) return null
  return { ...ANTIPATHIES[id] }
}

/** 反感（副本），未知给 null */
export function antipathyOf(id: unknown): Antipathy | null { return find(id) }
/** 文字，未知给空串 */
export function antipathyLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function antipathyLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=6） */
export function isAntipathetic(id: unknown): boolean { return antipathyLevel(id) >= 6 }
/** 全部 NPC id */
export function antipathyIds(): string[] { return Object.keys(ANTIPATHIES) }
