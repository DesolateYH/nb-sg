/**
 * NPC 安详 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Sedate {
  text: string
  level: number
}

export const SEDATES: Record<string, Sedate> = {
  huolang: { text: '慢慢支摊慢慢收。', level: 8 },
  tiejiang: { text: '炉火守得安安静静。', level: 9 },
  xuanshangpai: { text: '告示念完就坐下。', level: 5 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Sedate | null => {
  if (!isNpc(id) || !SEDATES[id]) return null
  return { ...SEDATES[id] }
}

/** 安详（副本），未知给 null */
export function sedateOf(id: unknown): Sedate | null { return find(id) }
/** 文字，未知给空串 */
export function sedateLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function sedateLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=6） */
export function isSedate(id: unknown): boolean { return sedateLevel(id) >= 6 }
/** 全部 NPC id */
export function sedateIds(): string[] { return Object.keys(SEDATES) }
