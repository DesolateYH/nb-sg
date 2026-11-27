/**
 * NPC 钻研 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface DiligenceStudy {
  text: string
  level: number
}

export const DILIGENCESTUDIES: Record<string, DiligenceStudy> = {
  huolang: { text: '为认一个字翻遍碑林。', level: 9 },
  tiejiang: { text: '为一块好铁拆了炉子。', level: 8 },
  xuanshangpai: { text: '为一句传闻跑遍溪谷。', level: 6 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): DiligenceStudy | null => {
  if (!isNpc(id) || !DILIGENCESTUDIES[id]) return null
  return { ...DILIGENCESTUDIES[id] }
}

/** 钻研（副本），未知给 null */
export function diligenceStudyOf(id: unknown): DiligenceStudy | null { return find(id) }
/** 文字，未知给空串 */
export function diligenceStudyLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function diligenceStudyLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=7） */
export function isStudious(id: unknown): boolean { return diligenceStudyLevel(id) >= 7 }
/** 全部 NPC id */
export function diligenceStudyIds(): string[] { return Object.keys(DILIGENCESTUDIES) }
