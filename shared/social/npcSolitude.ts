/**
 * NPC 独处 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Solitude {
  text: string
  level: number
}

export const SOLITUDES: Record<string, Solitude> = {
  huolang: { text: '收摊后谁也不找。', level: 7 },
  tiejiang: { text: '夜里独自看炉。', level: 8 },
  xuanshangpai: { text: '碑林里一坐半天。', level: 5 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Solitude | null => {
  if (!isNpc(id) || !SOLITUDES[id]) return null
  return { ...SOLITUDES[id] }
}

/** 独处（副本），未知给 null */
export function solitudeOf(id: unknown): Solitude | null { return find(id) }
/** 文字，未知给空串 */
export function solitudeLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function solitudeLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=6） */
export function isSolitary(id: unknown): boolean { return solitudeLevel(id) >= 6 }
/** 全部 NPC id */
export function solitudeIds(): string[] { return Object.keys(SOLITUDES) }
