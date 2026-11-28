/**
 * NPC 拒人千里 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface AloofAgain {
  text: string
  level: number
}

export const ALOOFAGAINS: Record<string, AloofAgain> = {
  huolang: { text: '看见生人就转身。', level: 8 },
  tiejiang: { text: '炉边不许生人坐。', level: 9 },
  xuanshangpai: { text: '告示念完就走。', level: 3 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): AloofAgain | null => {
  if (!isNpc(id) || !ALOOFAGAINS[id]) return null
  return { ...ALOOFAGAINS[id] }
}

/** 拒人千里（副本），未知给 null */
export function aloofAgainOf(id: unknown): AloofAgain | null { return find(id) }
/** 文字，未知给空串 */
export function aloofAgainLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function aloofAgainLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=6） */
export function isAloofAgain(id: unknown): boolean { return aloofAgainLevel(id) >= 6 }
/** 全部 NPC id */
export function aloofAgainIds(): string[] { return Object.keys(ALOOFAGAINS) }
