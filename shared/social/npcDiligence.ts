/**
 * NPC 勤勉 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Diligence {
  text: string
  level: number
}

export const DILIGENCES: Record<string, Diligence> = {
  huolang: { text: '天没亮就支摊。', level: 9 },
  tiejiang: { text: '炉子天天生。', level: 8 },
  xuanshangpai: { text: '告示一天换三回。', level: 6 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Diligence | null => {
  if (!isNpc(id) || !DILIGENCES[id]) return null
  return { ...DILIGENCES[id] }
}

/** 勤勉（副本），未知给 null */
export function diligenceOf(id: unknown): Diligence | null { return find(id) }
/** 文字，未知给空串 */
export function diligenceLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function diligenceLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=7） */
export function isDiligent(id: unknown): boolean { return diligenceLevel(id) >= 7 }
/** 全部 NPC id */
export function diligenceIds(): string[] { return Object.keys(DILIGENCES) }
