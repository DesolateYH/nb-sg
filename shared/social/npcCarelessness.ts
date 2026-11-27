/**
 * NPC 粗心 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Carelessness {
  text: string
  level: number
}

export const CARELESSNESS: Record<string, Carelessness> = {
  huolang: { text: '秤忘了归零。', level: 7 },
  tiejiang: { text: '炉子忘了封火。', level: 8 },
  xuanshangpai: { text: '告示贴反了都没发现。', level: 3 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Carelessness | null => {
  if (!isNpc(id) || !CARELESSNESS[id]) return null
  return { ...CARELESSNESS[id] }
}

/** 粗心（副本），未知给 null */
export function carelessnessOf(id: unknown): Carelessness | null { return find(id) }
/** 文字，未知给空串 */
export function carelessnessLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function carelessnessLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=6） */
export function isCareless(id: unknown): boolean { return carelessnessLevel(id) >= 6 }
/** 全部 NPC id */
export function carelessnessIds(): string[] { return Object.keys(CARELESSNESS) }
