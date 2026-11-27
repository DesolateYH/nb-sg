/**
 * NPC 乐观 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Optimism {
  text: string
  level: number
}

export const OPTIMISMS: Record<string, Optimism> = {
  huolang: { text: '相信明天货更好卖。', level: 9 },
  tiejiang: { text: '相信这块料能打好。', level: 6 },
  xuanshangpai: { text: '相信碑上总有答案。', level: 8 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Optimism | null => {
  if (!isNpc(id) || !OPTIMISMS[id]) return null
  return { ...OPTIMISMS[id] }
}

/** 乐观（副本），未知给 null */
export function optimismOf(id: unknown): Optimism | null { return find(id) }
/** 文字，未知给空串 */
export function optimismLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function optimismLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=7） */
export function isOptimistic(id: unknown): boolean { return optimismLevel(id) >= 7 }
/** 全部 NPC id */
export function optimismIds(): string[] { return Object.keys(OPTIMISMS) }
