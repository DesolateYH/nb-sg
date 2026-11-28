/**
 * NPC 悔意 —— 做错事后心里那点后悔，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface RegretFeel {
  text: string
  level: number
}

export const REGRETS: Record<string, RegretFeel> = {
  huolang: { text: '赊给那人的账，不曾再提。', level: 3 },
  tiejiang: { text: '那把没打完的剑，常想起。', level: 7 },
  xuanshangpai: { text: '没提醒那句「当心」，至今念叨。', level: 5 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): RegretFeel | null => {
  if (!isNpc(id) || !REGRETS[id]) return null
  return { ...REGRETS[id] }
}

/** 悔意（副本），未知给 null */
export function regretOf(id: unknown): RegretFeel | null { return find(id) }
/** 文字，未知给空串 */
export function regretLine(id: unknown): string { const r = find(id); return r ? r.text : '' }
/** 悔意程度，未知给 0 */
export function regretLevel(id: unknown): number { const r = find(id); return r ? r.level : 0 }
/** 是否深有悔意（>=6） */
export function isRemorseful(id: unknown): boolean { return regretLevel(id) >= 6 }
/** 全部 NPC id */
export function regretIds(): string[] { return NPC_PROFILES.map((p) => p.id) }
