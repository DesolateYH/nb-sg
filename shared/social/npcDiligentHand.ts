/**
 * NPC 勤快 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface DiligentHand {
  text: string
  level: number
}

export const DILIGENTHANDS: Record<string, DiligentHand> = {
  huolang: { text: '天不亮就开摊。', level: 9 },
  tiejiang: { text: '炉子天天生。', level: 8 },
  xuanshangpai: { text: '告示天天换。', level: 6 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): DiligentHand | null => {
  if (!isNpc(id) || !DILIGENTHANDS[id]) return null
  return { ...DILIGENTHANDS[id] }
}

/** 勤快（副本），未知给 null */
export function diligentHandOf(id: unknown): DiligentHand | null { return find(id) }
/** 文字，未知给空串 */
export function diligentHandLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function diligentHandLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=7） */
export function isDiligentHand(id: unknown): boolean { return diligentHandLevel(id) >= 7 }
/** 全部 NPC id */
export function diligentHandIds(): string[] { return Object.keys(DILIGENTHANDS) }
